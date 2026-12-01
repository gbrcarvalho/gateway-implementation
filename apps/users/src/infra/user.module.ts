import { Module } from '@nestjs/common';
import { UserController } from './user.controller.js';
import { LoginUserService } from '../application/login-user.service.js';
import { UserRepository } from '../domain/outbound-ports.js';
import { MockUserRepository } from '../mocks/mock-user.repository.js';
import { TokenGenerator } from '../domain/outbound-ports.js';
import { MockTokenGenerator } from '../mocks/mock-token-generator.service.js';

@Module({
  imports: [],
  controllers: [UserController],
  providers: [
    LoginUserService,
    { provide: UserRepository, useClass: MockUserRepository },
    { provide: TokenGenerator, useClass: MockTokenGenerator },
  ],
})
export class UserModule {}
