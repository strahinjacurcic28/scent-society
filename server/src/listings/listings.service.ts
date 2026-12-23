
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import {
  ListingStatus,
  ListingType,
  Prisma,
} from '../generated/prisma/client';

import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { ListingQueryDto } from './dto/listing-query.dto';

const listingInclude = {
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
      sortOrder: 'asc' as const,
    },
  },
  decantVariants: {
    orderBy: {
      volumeMl: 'asc' as const,
    },
  },
};

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE LISTING
  async create(sellerId: string, dto: CreateListingDto) {
    if (dto.type === ListingType.FULL_BOTTLE) {
      if (
        dto.bottleSizeMl === undefined ||
        dto.remainingPercentage === undefined ||
        dto.condition === undefined ||
        dto.priceRsd === undefined
      ) {
        throw new BadRequestException(
          'Full bottle listings require bottle size, remaining percentage, condition and price.',
        );
      }

      if (dto.decantVariants !== undefined) {
        throw new BadRequestException(
          'Full bottle listings cannot contain decant variants.',
        );
      }

      return this.prisma.listing.create({
        data: {
          sellerId,
          fragranceId: dto.fragranceId,
          type: ListingType.FULL_BOTTLE,
          title: dto.title,
          description: dto.description,
          bottleSizeMl: dto.bottleSizeMl,
          remainingPercentage: dto.remainingPercentage,
          condition: dto.condition,
          includesBox: dto.includesBox ?? false,
          batchCode: dto.batchCode,
          priceRsd: dto.priceRsd,
        },
        include: listingInclude,
      });
    }

    if (dto.type === ListingType.DECANT) {
      if (
        dto.decantVariants === undefined ||
        dto.decantVariants.length === 0
      ) {
        throw new BadRequestException(
          'Decant listings require at least one variant.',
        );
      }

      if (
        dto.bottleSizeMl !== undefined ||
        dto.remainingPercentage !== undefined ||
        dto.condition !== undefined ||
        dto.priceRsd !== undefined ||
        dto.batchCode !== undefined ||
        dto.includesBox !== undefined
      ) {
        throw new BadRequestException(
          'Decant listings cannot contain full bottle fields.',
        );
      }

      const seenVolumes = new Set<number>();

      for (const variant of dto.decantVariants) {
        if (seenVolumes.has(variant.volumeMl)) {
          throw new BadRequestException(
            'Each decant variant must have a unique volume.',
          );
        }

        seenVolumes.add(variant.volumeMl);
      }

      return this.prisma.listing.create({
        data: {
          sellerId,
          fragranceId: dto.fragranceId,
          type: ListingType.DECANT,
          title: dto.title,
          description: dto.description,
          decantVariants: {
            create: dto.decantVariants.map((variant) => ({
              volumeMl: variant.volumeMl,
              priceRsd: variant.priceRsd,
              stock: variant.stock ?? 0,
              atomizerType: variant.atomizerType,
            })),
          },
        },
        include: listingInclude,
      });
    }

    throw new BadRequestException('Invalid listing type.');
  }

  // PUBLIC MARKETPLACE
  async findAll(query: ListingQueryDto) {
    const {
      q,
      fragranceId,
      brandId,
      type,
      minPrice,
      maxPrice,
      page = 1,
      limit = 12,
      sortBy = 'newest',
    } = query;

    const where: Prisma.ListingWhereInput = {
      status: ListingStatus.ACTIVE,
      deletedAt: null,
    };

    if (fragranceId) {
      where.fragranceId = fragranceId;
    }

    if (type) {
      where.type = type;
    }

    if (brandId) {
      where.fragrance = {
        ...((where.fragrance as Prisma.FragranceScalarRelationFilter) ?? {}),
        is: {
          brandId,
        },
      };
    }

    if (q?.trim()) {
      where.OR = [
        {
          title: {
            contains: q.trim(),
            mode: 'insensitive',
          },
        },
        {
          description: {
            contains: q.trim(),
            mode: 'insensitive',
          },
        },
        {
          fragrance: {
            is: {
              name: {
                contains: q.trim(),
                mode: 'insensitive',
              },
            },
          },
        },
        {
          fragrance: {
            is: {
              brand: {
                is: {
                  name: {
                    contains: q.trim(),
                    mode: 'insensitive',
                  },
                },
              },
            },
          },
        },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter: Prisma.IntNullableFilter<'Listing'> = {};

      if (minPrice !== undefined) {
        priceFilter.gte = minPrice;
      }

      if (maxPrice !== undefined) {
        priceFilter.lte = maxPrice;
      }

      where.AND = [
        {
          OR: [
            {
              type: ListingType.FULL_BOTTLE,
              priceRsd: priceFilter,
            },
            {
              type: ListingType.DECANT,
              decantVariants: {
                some: {
                  priceRsd: {
                    ...(minPrice !== undefined && { gte: minPrice }),
                    ...(maxPrice !== undefined && { lte: maxPrice }),
                  },
                },
              },
            },
          ],
        },
      ];
    }

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      throw new BadRequestException(
        'Minimum price cannot exceed maximum price.',
      );
    }

    const orderBy: Prisma.ListingOrderByWithRelationInput =
      sortBy === 'price_asc'
        ? { priceRsd: 'asc' }
        : sortBy === 'price_desc'
          ? { priceRsd: 'desc' }
          : { createdAt: 'desc' };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.listing.findMany({
        where,
        include: listingInclude,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.listing.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // GET ONE ACTIVE LISTING
  async findOne(id: string) {
    const listing = await this.prisma.listing.findFirst({
      where: {
        id,
        status: ListingStatus.ACTIVE,
        deletedAt: null,
      },
      include: listingInclude,
    });

    if (!listing) {
      throw new NotFoundException('Listing not found.');
    }

    return listing;
  }

  // GET SELLER'S OWN LISTINGS
  async findMyListings(sellerId: string) {
    return this.prisma.listing.findMany({
      where: {
        sellerId,
        deletedAt: null,
      },
      include: listingInclude,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // UPDATE LISTING
  async update(
    id: string,
    sellerId: string,
    dto: UpdateListingDto,
  ) {
    const listing = await this.prisma.listing.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!listing) {
      throw new NotFoundException('Listing not found.');
    }

    if (listing.sellerId !== sellerId) {
      throw new ForbiddenException(
        'You can only update your own listings.',
      );
    }

    if (listing.status === ListingStatus.REMOVED) {
      throw new BadRequestException(
        'Removed listings cannot be updated.',
      );
    }

    if (listing.type === ListingType.FULL_BOTTLE) {
      if (dto.decantVariants !== undefined) {
        throw new BadRequestException(
          'Full bottle listings cannot contain decant variants.',
        );
      }

      return this.prisma.listing.update({
        where: { id },
        data: {
          title: dto.title,
          description: dto.description,
          bottleSizeMl: dto.bottleSizeMl,
          remainingPercentage: dto.remainingPercentage,
          condition: dto.condition,
          includesBox: dto.includesBox,
          batchCode: dto.batchCode,
          priceRsd: dto.priceRsd,
        },
        include: listingInclude,
      });
    }

    if (
      dto.bottleSizeMl !== undefined ||
      dto.remainingPercentage !== undefined ||
      dto.condition !== undefined ||
      dto.priceRsd !== undefined ||
      dto.batchCode !== undefined ||
      dto.includesBox !== undefined
    ) {
      throw new BadRequestException(
        'Decant listings cannot contain full bottle fields.',
      );
    }

    if (dto.decantVariants !== undefined) {
      const seenVolumes = new Set<number>();

      for (const variant of dto.decantVariants) {
        if (seenVolumes.has(variant.volumeMl)) {
          throw new BadRequestException(
            'Each decant variant must have a unique volume.',
          );
        }

        seenVolumes.add(variant.volumeMl);
      }
    }

    
return this.prisma.$transaction(async (tx) => {
  if (dto.decantVariants !== undefined) {
    const submittedVolumes = dto.decantVariants.map(
      (variant) => variant.volumeMl,
    );

    // Set omitted variants to zero stock instead of deleting them.
    await tx.decantVariant.updateMany({
      where: {
        listingId: id,
        volumeMl: {
          notIn: submittedVolumes,
        },
      },
      data: {
        stock: 0,
      },
    });

    // Update existing variants or create new ones.
    for (const variant of dto.decantVariants) {
      await tx.decantVariant.upsert({
        where: {
          listingId_volumeMl: {
            listingId: id,
            volumeMl: variant.volumeMl,
          },
        },
        update: {
          priceRsd: variant.priceRsd,
          stock: variant.stock ?? 0,
          atomizerType: variant.atomizerType,
        },
        create: {
          listingId: id,
          volumeMl: variant.volumeMl,
          priceRsd: variant.priceRsd,
          stock: variant.stock ?? 0,
          atomizerType: variant.atomizerType,
        },
      });
    }
  }

  return tx.listing.update({
    where: { id },
    data: {
      title: dto.title,
      description: dto.description,
    },
        include: listingInclude,
    });
    });

  }

  // SOFT DELETE LISTING
  async remove(id: string, sellerId: string) {
    const listing = await this.prisma.listing.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!listing) {
      throw new NotFoundException('Listing not found.');
    }

    if (listing.sellerId !== sellerId) {
      throw new ForbiddenException(
        'You can only remove your own listings.',
      );
    }

    if (listing.status === ListingStatus.REMOVED) {
      throw new BadRequestException('Listing is already removed.');
    }

    return this.prisma.listing.update({
      where: { id },
      data: {
        status: ListingStatus.REMOVED,
        deletedAt: new Date(),
      },
    });
  }
}
