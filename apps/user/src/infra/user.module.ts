import { Module } from '@nestjs/common';
import { UserController } from './user.controller.js';
import { LoginUserService } from '../application/login-user.service.js';
import { CreateUserService } from '../application/create-user.service.js';
import { PasswordHasher, TokenGenerator, UserRepository } from '../domain/outbound-ports.js';
import { MockUserRepository } from '../mocks/mock-user.repository.js';
import { JwtModule } from '@nestjs/jwt';
import { TokenGeneratorService } from './token-generator.service.js';
import { BcryptPasswordHasher } from './password-hasher.service.js';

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
    CreateUserService,
    { provide: UserRepository, useClass: MockUserRepository },
    { provide: TokenGenerator, useClass: TokenGeneratorService },
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
  ],
})
export class UserModule {}
