import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { NestModule, MiddlewareConsumer } from '@nestjs/common';
import { CsrfModule } from './csrf/csrf.module';
import { CsrfMiddleware } from './csrf/csrf.middleware';
import { CatalogueModule } from './catalogue/catalogue.module';

@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true,
  }),
   PrismaModule,
   HealthModule,
   AuthModule,
   CsrfModule,
   CatalogueModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(CsrfMiddleware)
      .forRoutes('*');
  }
}
