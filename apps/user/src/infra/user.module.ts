import { Module } from '@nestjs/common';
import { UserController } from './user.controller.js';
import { LoginUserService } from '../application/login-user.service.js';
import { UserRepository } from '../domain/outbound-ports.js';
import { MockUserRepository } from '../mocks/mock-user.repository.js';
import { TokenGenerator } from '../domain/outbound-ports.js';
import { MockTokenGenerator } from '../mocks/mock-token-generator.service.js';
import { JwtModule } from '@nestjs/jwt';
import { TokenGeneratorService } from './token-generator.service.js';
import { InMemoryTokenRepository } from './in-memory-token-repository.js';
import { RevokedTokenRepository } from '../domain/outbound-ports.js';
import { LogoutUserService } from '../application/logout-user.service.js';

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
    LogoutUserService,
    { provide: UserRepository, useClass: MockUserRepository },
    { provide: TokenGenerator, useClass: TokenGeneratorService },
    { provide: RevokedTokenRepository, useClass: InMemoryTokenRepository },
  ],
})
export class UserModule {}
