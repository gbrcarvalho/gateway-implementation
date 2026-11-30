import { Module } from '@nestjs/common';
import { GatewayController } from './gateway.controller.js';
import { AuthController } from './auth/auth.controller.js';
import { HttpModule } from '@nestjs/axios';
import { APP_FILTER } from '@nestjs/core';
import { GatewayExceptionFilter } from './gateway-exception.filter.js';

@Module({
  imports: [HttpModule],
  controllers: [GatewayController, AuthController],
  providers: [
    { provide: APP_FILTER, useClass: GatewayExceptionFilter }
  ],
})
export class GatewayModule {}
