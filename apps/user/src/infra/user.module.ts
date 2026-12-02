import { Module } from '@nestjs/common';
import { UserController } from './user.controller.js';
import { LoginUserService } from '../application/login-user.service.js';
import { CreateUserService } from '../application/create-user.service.js';
import { RequestPasswordResetService } from '../application/request-password-reset.service.js';
import { ResetPasswordService } from '../application/reset-password.service.js';
import {
  PasswordHasher,
  PasswordResetNotifier,
  PasswordResetTokenGenerator,
  PasswordResetTokenRepository,
  TokenGenerator,
  UserRepository,
} from '../domain/outbound-ports.js';
import { MockUserRepository } from '../mocks/mock-user.repository.js';
import { JwtModule } from '@nestjs/jwt';
import { TokenGeneratorService } from './token-generator.service.js';
import { BcryptPasswordHasher } from './password-hasher.service.js';
import { InMemoryPasswordResetTokenRepository } from './in-memory-password-reset-token.repository.js';
import { CryptoPasswordResetTokenGenerator } from './password-reset-token-generator.service.js';
import { ConsolePasswordResetNotifier } from './notifiers/console-password-reset-notifier.service.js';
import { BrevoPasswordResetNotifier } from './notifiers/brevo-password-reset-notifier.service.js';

const passwordResetNotifierProvider = {
  provide: PasswordResetNotifier,
  useFactory: (): PasswordResetNotifier => {
    const provider = process.env.MAIL_PROVIDER ?? 'console'

    if (provider === 'brevo') return new BrevoPasswordResetNotifier()

    if (provider !== 'console') {
      throw new Error(`Unknown MAIL_PROVIDER: ${provider}`)
    }

    if (process.env.NODE_ENV === 'production') {
      throw new Error('MAIL_PROVIDER=console is not allowed in production')
    }

    return new ConsolePasswordResetNotifier()
  },
}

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
    RequestPasswordResetService,
    ResetPasswordService,
    { provide: UserRepository, useClass: MockUserRepository },
    { provide: TokenGenerator, useClass: TokenGeneratorService },
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
    { provide: PasswordResetTokenRepository, useClass: InMemoryPasswordResetTokenRepository },
    { provide: PasswordResetTokenGenerator, useClass: CryptoPasswordResetTokenGenerator },
    passwordResetNotifierProvider,
  ],
})
export class UserModule {}
