import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { UserModule } from './infra/user.module.js';

async function bootstrap() {
  const PORT = process.env.PORT ?? 4002

  const app = await NestFactory.create(UserModule);
  app.useGlobalPipes(new ValidationPipe())
  await app.listen(PORT);
  Logger.log(`users service running on ${PORT}`)
}
await bootstrap();
