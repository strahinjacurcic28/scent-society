
import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';

import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  // Create a review for the seller of a listing.
  async create(authorId: string, dto: CreateReviewDto) {
    const listing = await this.prisma.listing.findFirst({
      where: {
        id: dto.listingId,
        deletedAt: null,
      },
      select: {
        id: true,
        sellerId: true,
      },
    });

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    if (listing.sellerId === authorId) {
      throw new BadRequestException(
        'You cannot review your own listing',
      );
    }

    try {
      return await this.prisma.review.create({
        data: {
          listingId: listing.id,
          authorId,
          recipientId: listing.sellerId,
          rating: dto.rating,
          comment: dto.comment?.trim() || null,
        },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          recipient: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          listing: {
            select: {
              id: true,
              title: true,
              fragrance: {
                select: {
                  name: true,
                  brand: {
                    select: {
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'You have already reviewed this listing',
        );
      }

      throw error;
    }
  }

  // Retrieve all reviews received by a seller.
  async findBySeller(sellerId: string) {
    const seller = await this.prisma.user.findUnique({
      where: {
        id: sellerId,
      },
      select: {
        id: true,
      },
    });

    if (!seller) {
      throw new NotFoundException('Seller not found');
    }

    const reviews = await this.prisma.review.findMany({
      where: {
        recipientId: sellerId,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        listing: {
          select: {
            id: true,
            title: true,
            fragrance: {
              select: {
                name: true,
                brand: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews === 0
        ? 0
        : Number(
            (
              reviews.reduce(
                (sum, review) => sum + review.rating,
                0,
              ) / totalReviews
            ).toFixed(2),
          );

    return {
      averageRating,
      totalReviews,
      reviews,
    };
  }

  // Retrieve all reviews associated with a listing.
  async findByListing(listingId: string) {
    const listing = await this.prisma.listing.findFirst({
      where: {
        id: listingId,
        deletedAt: null,
      },
      select: {
        id: true,
      },
    });

    if (!listing) {
      throw new NotFoundException('Listing not found');
    }

    return this.prisma.review.findMany({
      where: {
        listingId,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Retrieve reviews received by the authenticated user.
  async findMyReviews(userId: string) {
    return this.prisma.review.findMany({
      where: {
        recipientId: userId,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        listing: {
          select: {
            id: true,
            title: true,
            fragrance: {
              select: {
                name: true,
                brand: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
