
import {
  Body,
  Controller,
  Get,
  Post,
  Res,
  UseGuards,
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
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(dto);

    response.cookie('access_token', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite:
        process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 15 * 60 * 1000,
      path: '/',
    });

    return {
      message: result.message,
      user: result.user,
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getMe(user.userId);
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite:
        process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
    });

    return {
      message: 'Logged out successfully.',
    };
  }
}
