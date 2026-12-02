import { Module } from '@nestjs/common';
import { UserController } from './user.controller.js';
import { LoginUserService } from '../application/login-user.service.js';
import { UserRepository } from '../domain/outbound-ports.js';
import { MockUserRepository } from '../mocks/mock-user.repository.js';
import { TokenGenerator } from '../domain/outbound-ports.js';
import { MockTokenGenerator } from '../mocks/mock-token-generator.service.js';
import { JwtModule } from '@nestjs/jwt';
import { TokenGeneratorService } from './token-generator.service.js';

@Module({
  imports: [
    JwtModule.register({
      secret: 'uma-chave-super-secreta-armazenada-de-forma-super-segura',
      signOptions: { expiresIn: '1h' }
    })
  ],
  controllers: [UserController],
  providers: [
    LoginUserService,
    { provide: UserRepository, useClass: MockUserRepository },
    { provide: TokenGenerator, useClass: TokenGeneratorService },
  ],
})
export class UserModule {}
