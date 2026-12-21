
import {
  Body,
  Controller,
  Get,
  Post,
  Res,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { Req } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import type { AuthenticatedUser } from './decorators/current-user.decorator';
import { CsrfService } from '../csrf/csrf.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService, private readonly csrfService: CsrfService) {}

  
@Get('csrf')
getCsrfToken(
  @Req() request: Request,
  @Res({ passthrough: true }) response: Response,
) {
  let bindingSecret = request.cookies?.csrf_binding;

  if (
    typeof bindingSecret !== 'string' ||
    !/^[a-f0-9]{64}$/i.test(bindingSecret)
  ) {
    bindingSecret = randomBytes(32).toString('hex');
  }

  const csrfToken = this.csrfService.generateToken(bindingSecret);

  const isProduction = process.env.NODE_ENV === 'production';

  const cookieOptions = {
    secure: isProduction,
    sameSite: isProduction ? 'none' as const : 'lax' as const,
    path: '/',
    maxAge: 60 * 60 * 1000,
  };

  response.cookie('csrf_binding', bindingSecret, {
    ...cookieOptions,
    httpOnly: true,
  });

  response.cookie('csrf_token', csrfToken, {
    ...cookieOptions,
    httpOnly: false,
  });

  return {
    csrfToken,
  };
}


  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
async login(
  @Body() dto: LoginDto,
  @Req() request: Request,
  @Res({ passthrough: true }) response: Response,
) {
  const result = await this.authService.login(
    dto,
    request.get('user-agent'),
  );

  const isProduction = process.env.NODE_ENV === 'production';

  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' as const : 'lax' as const,
    path: '/',
  };

  response.cookie('access_token', result.accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });

  response.cookie('refresh_token', result.refreshToken, {
    ...cookieOptions,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  return {
    message: result.message,
    user: result.user,
  };
}

@Post('refresh')
async refresh(
  @Req() request: Request,
  @Res({ passthrough: true }) response: Response,
) {
  const refreshToken = request.cookies?.refresh_token;

  if (typeof refreshToken !== 'string') {
    throw new UnauthorizedException('Refresh token is missing.');
  }

  const result = await this.authService.refresh(refreshToken);

  const isProduction = process.env.NODE_ENV === 'production';

  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' as const : 'lax' as const,
    path: '/',
  };

  response.cookie('access_token', result.accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });

  response.cookie('refresh_token', result.refreshToken, {
    ...cookieOptions,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  return {
    message: 'Tokens refreshed successfully.',
  };
}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getMe(user.userId);
  }

  @Post('logout')
async logout(
  @Req() request: Request,
  @Res({ passthrough: true }) response: Response,
) {
  await this.authService.logout(request.cookies?.refresh_token);

  const isProduction = process.env.NODE_ENV === 'production';

  const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' as const : 'lax' as const,
    path: '/',
  };

  response.clearCookie('access_token', cookieOptions);
  response.clearCookie('refresh_token', cookieOptions);

  return {
    message: 'Logged out successfully.',
  };
}
}
