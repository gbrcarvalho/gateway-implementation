import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { GatewayModule } from './infra/gateway.module.js';

async function bootstrap() {
  const PORT = process.env.PORT ?? 4001

  const app = await NestFactory.create(GatewayModule);
  await app.listen(PORT);

  Logger.log(`gateway service running on ${PORT}`)
}
await bootstrap();
