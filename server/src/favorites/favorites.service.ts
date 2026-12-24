
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { AddFavoriteDto } from './dto/add-favorite.dto';

import { Prisma } from '../generated/prisma/client';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly favoriteInclude = {
    listing: {
      include: {
        fragrance: {
          include: {
            brand: true,
            notes: {
              include: {
                note: true,
              },
            },
          },
        },
        seller: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            city: true,
          },
        },
        images: {
          orderBy: {
            sortOrder: 'asc',
          },
        },
        decantVariants: {
          orderBy: {
            volumeMl: 'asc',
          },
        },
      },
    },
  } satisfies Prisma.FavoriteInclude;

  async add(userId: string, dto: AddFavoriteDto) {
    const listing = await this.prisma.listing.findFirst({
      where: {
        id: dto.listingId,
        status: 'ACTIVE',
        deletedAt: null,
      },
      select: {
        id: true,
      },
    });

    if (!listing) {
      throw new NotFoundException('Listing not found or unavailable');
    }

    return this.prisma.favorite.upsert({
      where: {
        userId_listingId: {
          userId,
          listingId: dto.listingId,
        },
      },
      update: {},
      create: {
        userId,
        listingId: dto.listingId,
      },
      include: this.favoriteInclude,
    });
  }

  async findAll(userId: string) {
    return this.prisma.favorite.findMany({
      where: {
        userId,
      },
      include: this.favoriteInclude,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async remove(userId: string, listingId: string) {
    const favorite = await this.prisma.favorite.findUnique({
      where: {
        userId_listingId: {
          userId,
          listingId,
        },
      },
    });

    if (!favorite) {
      throw new NotFoundException('Favorite not found');
    }

    await this.prisma.favorite.delete({
      where: {
        userId_listingId: {
          userId,
          listingId,
        },
      },
    });

    return {
      message: 'Listing removed from favorites',
    };
  }
}
