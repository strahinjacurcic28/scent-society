
import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'crypto';

@Injectable()
export class CsrfService {
  private readonly secret: string;
  private readonly tokenLifetime = 60 * 60 * 1000;

  constructor(configService: ConfigService) {
    this.secret = configService.get<string>('CSRF_SECRET') ?? '';

    if (this.secret.length < 64) {
      throw new InternalServerErrorException(
        'CSRF_SECRET must contain at least 64 characters.',
      );
    }
  }

  generateToken(bindingSecret: string): string {
    const timestamp = Date.now().toString();
    const nonce = randomBytes(32).toString('hex');
    const payload = `${timestamp}.${nonce}`;

    const signature = createHmac('sha256', this.secret)
      .update(`${bindingSecret}.${payload}`)
      .digest('hex');

    return `${payload}.${signature}`;
  }

  validateToken(
    token: string,
    bindingSecret: string,
  ): boolean {
    try {
      if (!/^[a-f0-9]{64}$/i.test(bindingSecret)) {
        return false;
      }

      const parts = token.split('.');

      if (parts.length !== 3) {
        return false;
      }

      const [timestamp, nonce, signature] = parts;

      if (
        !/^\d+$/.test(timestamp) ||
        !/^[a-f0-9]{64}$/i.test(nonce) ||
        !/^[a-f0-9]{64}$/i.test(signature)
      ) {
        return false;
      }

      const tokenTime = Number(timestamp);
      const now = Date.now();

      if (
        !Number.isSafeInteger(tokenTime) ||
        tokenTime > now + 60_000 ||
        now - tokenTime > this.tokenLifetime
      ) {
        return false;
      }

      const payload = `${timestamp}.${nonce}`;

      const expectedSignature = createHmac('sha256', this.secret)
        .update(`${bindingSecret}.${payload}`)
        .digest();

      const receivedSignature = Buffer.from(signature, 'hex');

      return timingSafeEqual(expectedSignature, receivedSignature);
    } catch {
      return false;
    }
  }
}
