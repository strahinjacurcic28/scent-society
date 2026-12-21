
import {
  ConflictException,
  Injectable,
} from '@nestjs/common';

import { createHash, randomBytes, randomUUID } from 'crypto';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
  constructor(
  private readonly prisma: PrismaService,
  private readonly jwtService: JwtService,
) {}

private readonly refreshTokenLifetime = 30 * 24 * 60 * 60 * 1000;

private hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

private generateRefreshToken(): string {
  return randomBytes(64).toString('hex');
}

private async createRefreshSession(
  userId: string,
  userAgent?: string,
) {
  const refreshToken = this.generateRefreshToken();
  const familyId = randomUUID();

  await this.prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: this.hashRefreshToken(refreshToken),
      familyId,
      expiresAt: new Date(Date.now() + this.refreshTokenLifetime),
      userAgent,
    },
  });

  return refreshToken;
}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const username = dto.username.trim();

    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username },
        ],
      },
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ConflictException('Email is already registered.');
      }

      throw new ConflictException('Username is already taken.');
    }

    const passwordHash = await argon2.hash(dto.password);

    let user;

    try {
    user = await this.prisma.user.create({
        data: {
        email,
        username,
        displayName: dto.displayName.trim(),
        passwordHash,
        },
        select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        createdAt: true,
        },
    });
    } catch (error) {
    if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
    ) {
        throw new ConflictException(
        'Email or username is already registered.',
        );
    }

    throw error;
    }

    return {
      message: 'Account created successfully.',
      user,
    };
  }


async login(dto: LoginDto, userAgent?: string ) {
  const email = dto.email.trim().toLowerCase();

  const user = await this.prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new UnauthorizedException('Invalid email or password.');
  }

  const passwordMatches = await argon2.verify(
    user.passwordHash,
    dto.password,
  );

  if (!passwordMatches) {
    throw new UnauthorizedException('Invalid email or password.');
  }

  const payload = {
    sub: user.id,
    email: user.email,
  };

  const accessToken = await this.jwtService.signAsync(payload);

  const refreshToken = await this.createRefreshSession(
  user.id,
  userAgent,
);

  return {
    message: 'Login successful.',
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
    },
  };
}

async refresh(refreshToken: string) {
  const tokenHash = this.hashRefreshToken(refreshToken);

  const storedToken = await this.prisma.refreshToken.findUnique({
    where: { tokenHash },
  });

  if (!storedToken) {
    throw new UnauthorizedException('Invalid refresh token.');
  }

  if (storedToken.revokedAt) {
    await this.prisma.refreshToken.updateMany({
      where: {
        familyId: storedToken.familyId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    throw new UnauthorizedException(
      'Refresh token reuse detected. Session revoked.',
    );
  }

  if (storedToken.expiresAt <= new Date()) {
    throw new UnauthorizedException('Refresh token expired.');
  }

  const newRefreshToken = this.generateRefreshToken();
  const newTokenHash = this.hashRefreshToken(newRefreshToken);

  const newAccessToken = await this.jwtService.signAsync({
    sub: storedToken.userId,
  });

  const rotationResult = await this.prisma.$transaction(async (tx) => {
    const result = await tx.refreshToken.updateMany({
      where: {
        id: storedToken.id,
        revokedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
      data: {
        revokedAt: new Date(),
        lastUsedAt: new Date(),
      },
    });

    if (result.count !== 1) {
      return false;
    }

    await tx.refreshToken.create({
      data: {
        userId: storedToken.userId,
        tokenHash: newTokenHash,
        familyId: storedToken.familyId,
        expiresAt: new Date(Date.now() + this.refreshTokenLifetime),
        userAgent: storedToken.userAgent,
      },
    });

    return true;
  });

  if (!rotationResult) {
    await this.prisma.refreshToken.updateMany({
      where: {
        familyId: storedToken.familyId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    throw new UnauthorizedException(
      'Refresh token reuse detected. Session revoked.',
    );
  }

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

async logout(refreshToken?: string) {
  if (!refreshToken) {
    return;
  }

  const tokenHash = this.hashRefreshToken(refreshToken);

  const storedToken = await this.prisma.refreshToken.findUnique({
    where: { tokenHash },
    select: {
      familyId: true,
    },
  });

  if (!storedToken) {
    return;
  }

  await this.prisma.refreshToken.updateMany({
    where: {
      familyId: storedToken.familyId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

async getMe(userId: string) {
  const user = await this.prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      city: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new UnauthorizedException('User no longer exists.');
  }

  return user;
}


}
