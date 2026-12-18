
import {
  ConflictException,
  Injectable,
} from '@nestjs/common';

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


async login(dto: LoginDto) {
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

  return {
    message: 'Login successful.',
    accessToken,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
    },
  };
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
