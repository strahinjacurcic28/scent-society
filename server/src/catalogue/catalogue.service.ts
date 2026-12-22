
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { GetFragrancesDto } from './dto/get-fragrances.dto';

@Injectable()
export class CatalogueService {
  constructor(private readonly prisma: PrismaService) {}

  async getBrands() {
    return this.prisma.brand.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { fragrances: true },
        },
      },
    });
  }

  async getBrandById(id: string) {
    const brand = await this.prisma.brand.findUnique({
      where: { id },
      include: {
        fragrances: {
          orderBy: { name: 'asc' },
          include: {
            notes: {
              include: { note: true },
            },
          },
        },
        _count: {
          select: { fragrances: true },
        },
      },
    });

    if (!brand) {
      throw new NotFoundException('Brand not found.');
    }

    return brand;
  }

  async getNotes() {
    return this.prisma.note.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { fragrances: true },
        },
      },
    });
  }

  async getFragrances(query: GetFragrancesDto) {
    const {
      q,
      brandId,
      concentration,
      gender,
      noteId,
      page,
      limit,
      sortBy,
    } = query;

    const where: Prisma.FragranceWhereInput = {
      ...(brandId && { brandId }),
      ...(concentration && {
        concentration: concentration as Prisma.FragranceWhereInput['concentration'],
      }),
      ...(gender && {
        gender: gender as Prisma.FragranceWhereInput['gender'],
      }),
      ...(noteId && {
        notes: {
          some: { noteId },
        },
      }),
      ...(q && {
        OR: [
          {
            name: {
              contains: q.trim(),
              mode: 'insensitive',
            },
          },
          {
            brand: {
              name: {
                contains: q.trim(),
                mode: 'insensitive',
              },
            },
          },
        ],
      }),
    };

    let orderBy: Prisma.FragranceOrderByWithRelationInput;

    switch (sortBy) {
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'releaseYear':
        orderBy = { releaseYear: 'desc' };
        break;
      default:
        orderBy = { name: 'asc' };
    }

    const skip = (page - 1) * limit;

    const [fragrances, total] = await this.prisma.$transaction([
      this.prisma.fragrance.findMany({
        where,
        include: {
          brand: true,
          notes: {
            include: { note: true },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.fragrance.count({ where }),
    ]);

    return {
      data: fragrances,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getFragranceById(id: string) {
    const fragrance = await this.prisma.fragrance.findUnique({
      where: { id },
      include: {
        brand: true,
        notes: {
          include: { note: true },
        },
      },
    });

    if (!fragrance) {
      throw new NotFoundException('Fragrance not found.');
    }

    return fragrance;
  }
}
