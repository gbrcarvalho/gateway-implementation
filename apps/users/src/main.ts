import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module.js';

async function bootstrap() {
  const PORT = process.env.PORT ?? 4002

  const app = await NestFactory.create(AppModule);
  await app.listen(PORT);
  Logger.log(`users service running on ${PORT}`)
}
await bootstrap();
