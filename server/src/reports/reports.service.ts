
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(reporterId: string, dto: CreateReportDto) {
    // Exactly one target must be supplied.
    const targets = [
      dto.listingId,
      dto.reportedUserId,
      dto.messageId,
    ].filter((target) => target !== undefined);

    if (targets.length !== 1) {
      throw new BadRequestException(
        'A report must target exactly one listing, user, or message',
      );
    }

    let listingId: string | null = null;
    let reportedUserId: string | null = null;
    let messageId: string | null = null;

    // Listing report
    if (dto.listingId) {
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

      if (listing.sellerId === reporterId) {
        throw new BadRequestException(
          'You cannot report your own listing',
        );
      }

      listingId = listing.id;
    }

    // User report
    if (dto.reportedUserId) {
      if (dto.reportedUserId === reporterId) {
        throw new BadRequestException(
          'You cannot report yourself',
        );
      }

      const user = await this.prisma.user.findUnique({
        where: { id: dto.reportedUserId },
        select: { id: true },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      reportedUserId = user.id;
    }

    // Message report
    if (dto.messageId) {
      const message = await this.prisma.message.findUnique({
        where: { id: dto.messageId },
        select: {
          id: true,
          senderId: true,
          conversation: {
            select: {
              buyerId: true,
              sellerId: true,
            },
          },
        },
      });

      if (!message) {
        throw new NotFoundException('Message not found');
      }

      const isParticipant =
        message.conversation.buyerId === reporterId ||
        message.conversation.sellerId === reporterId;

      if (!isParticipant) {
        throw new NotFoundException('Message not found');
      }

      if (message.senderId === reporterId) {
        throw new BadRequestException(
          'You cannot report your own message',
        );
      }

      messageId = message.id;

      // Automatically identify the message sender as the reported user.
      reportedUserId = message.senderId;
    }

    return this.prisma.report.create({
      data: {
        reporterId,
        listingId,
        reportedUserId,
        messageId,
        reason: dto.reason,
        description: dto.description?.trim() || null,
      },
      select: {
        id: true,
        reporterId: true,
        listingId: true,
        reportedUserId: true,
        messageId: true,
        reason: true,
        description: true,
        status: true,
        createdAt: true,
      },
    });
  }

  async findMyReports(userId: string) {
    return this.prisma.report.findMany({
      where: {
        reporterId: userId,
      },
      select: {
        id: true,
        listingId: true,
        reportedUserId: true,
        messageId: true,
        reason: true,
        description: true,
        status: true,
        createdAt: true,
        resolvedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
