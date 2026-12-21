
import {
  Injectable,
  NestMiddleware,
} from '@nestjs/common';

import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import { timingSafeEqual } from 'crypto';
import { CsrfService } from './csrf.service';

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  constructor(private readonly csrfService: CsrfService) {}

  use(
    request: Request,
    response: Response,
    next: NextFunction,
  ) {
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

    if (safeMethods.includes(request.method)) {
      return next();
    }

    const headerToken = request.headers['x-csrf-token'];
    const cookieToken = request.cookies?.csrf_token;
    const bindingSecret = request.cookies?.csrf_binding;

    if (
      typeof headerToken !== 'string' ||
      typeof cookieToken !== 'string' ||
      typeof bindingSecret !== 'string'
    ) {
      return response.status(403).json({
        statusCode: 403,
        message: 'Missing CSRF token or browser binding.',
        error: 'Forbidden',
      });
    }

    const headerBuffer = Buffer.from(headerToken);
    const cookieBuffer = Buffer.from(cookieToken);

    if (
      headerBuffer.length !== cookieBuffer.length ||
      !timingSafeEqual(headerBuffer, cookieBuffer) ||
      !this.csrfService.validateToken(headerToken, bindingSecret)
    ) {
      return response.status(403).json({
        statusCode: 403,
        message: 'Invalid CSRF token.',
        error: 'Forbidden',
      });
    }

    next();
  }
}
