
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '../generated/prisma/client';

import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class ConversationsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly conversationInclude = {
    listing: {
      include: {
        fragrance: {
          include: {
            brand: true,
          },
        },
        images: {
          orderBy: {
            sortOrder: 'asc',
          },
        },
      },
    },
    buyer: {
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        city: true,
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
    messages: {
      take: 1,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            displayName: true,
          },
        },
      },
    },
  } satisfies Prisma.ConversationInclude;

  // Create a conversation or return the existing one.
  async create(userId: string, dto: CreateConversationDto) {
    const listing = await this.prisma.listing.findFirst({
      where: {
        id: dto.listingId,
        status: 'ACTIVE',
        deletedAt: null,
      },
      select: {
        id: true,
        sellerId: true,
      },
    });

    if (!listing) {
      throw new NotFoundException(
        'Listing not found or unavailable',
      );
    }

    if (listing.sellerId === userId) {
      throw new BadRequestException(
        'You cannot start a conversation with yourself',
      );
    }

    return this.prisma.conversation.upsert({
      where: {
        listingId_buyerId: {
          listingId: listing.id,
          buyerId: userId,
        },
      },
      update: {},
      create: {
        listingId: listing.id,
        buyerId: userId,
        sellerId: listing.sellerId,
      },
      include: this.conversationInclude,
    });
  }

  // Retrieve all conversations belonging to the authenticated user.
  async findAll(userId: string) {
    return this.prisma.conversation.findMany({
      where: {
        OR: [
          { buyerId: userId },
          { sellerId: userId },
        ],
      },
      include: this.conversationInclude,
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  // Retrieve all messages from a conversation.
  async findMessages(conversationId: string, userId: string) {
    const conversation = await this.prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [
          { buyerId: userId },
          { sellerId: userId },
        ],
      },
      select: {
        id: true,
      },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    return this.prisma.message.findMany({
      where: {
        conversationId,
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  // Send a message as the authenticated user.
  async sendMessage(
    conversationId: string,
    userId: string,
    dto: SendMessageDto,
  ) {
    const content = dto.content.trim();

    if (!content) {
      throw new BadRequestException(
        'Message cannot be empty',
      );
    }

    const conversation = await this.prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [
          { buyerId: userId },
          { sellerId: userId },
        ],
      },
      select: {
        id: true,
      },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const message = await tx.message.create({
        data: {
          conversationId,
          senderId: userId,
          content,
        },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
        },
      });

      await tx.conversation.update({
        where: {
          id: conversationId,
        },
        data: {
          updatedAt: new Date(),
        },
      });

      return message;
    });
  }

  // Mark messages from the other participant as read.
  async markAsRead(conversationId: string, userId: string) {
    const conversation = await this.prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [
          { buyerId: userId },
          { sellerId: userId },
        ],
      },
      select: {
        id: true,
        buyerId: true,
      },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.conversation.update({
        where: {
          id: conversationId,
        },
        data: conversation.buyerId === userId
          ? { buyerLastReadAt: now }
          : { sellerLastReadAt: now },
      }),

      this.prisma.message.updateMany({
        where: {
          conversationId,
          senderId: {
            not: userId,
          },
          readAt: null,
        },
        data: {
          readAt: now,
        },
      }),
    ]);

    return {
      message: 'Conversation marked as read',
      readAt: now,
    };
  }
}
