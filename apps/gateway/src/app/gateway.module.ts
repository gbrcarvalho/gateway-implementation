import { Module } from '@nestjs/common';
import { GatewayController } from './gateway.controller.js';
import { AuthController } from './auth/auth.controller.js';
import { HttpModule } from '@nestjs/axios';
import { APP_FILTER } from '@nestjs/core';
import { GatewayExceptionFilter } from './gateway-exception.filter.js';
import { JwtModule } from '@nestjs/jwt';
import { AuthGuard } from './auth/auth.guard.js';
import { LogoutService } from '../application/logout.service.js';
import { RevokedTokenRepository, TokenVerificator } from '../domain/outbound-ports.js';
import { TokenVerificatorService } from '../infra/token-verificator.service.js';
import { InMemoryTokenRepository } from '../infra/in-memory-token-repository.js';

@Module({
  imports: [
    HttpModule,
    JwtModule.register({
      secret: 'uma-chave-super-secreta-armazenada-de-forma-super-segura',
      signOptions: { expiresIn: '1h' }
    })
  ],
  controllers: [GatewayController, AuthController],
  providers: [
    { provide: APP_FILTER, useClass: GatewayExceptionFilter },
    { provide: TokenVerificator, useClass: TokenVerificatorService },
    { provide: RevokedTokenRepository, useClass: InMemoryTokenRepository },
    AuthGuard,
    LogoutService,
  ],
})
export class GatewayModule {}
