import { Injectable } from '@nestjs/common'
import { InvalidPasswordResetToken, WeakPassword } from '../domain/errors.js'
import {
  PasswordHasher,
  PasswordResetTokenGenerator,
  PasswordResetTokenRepository,
  UserRepository,
} from '../domain/outbound-ports.js'
import { passwordStrengthErrors } from '../domain/password-policy.js'

export type ResetPasswordInput = {
  token: string
  password: string
}

@Injectable()
export class ResetPasswordService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenRepository: PasswordResetTokenRepository,
    private readonly tokenGenerator: PasswordResetTokenGenerator,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: ResetPasswordInput): Promise<void> {
    const tokenHash = this.tokenGenerator.hash(input.token)
    const resetToken = await this.tokenRepository.findByTokenHash(tokenHash)

    if (!resetToken || resetToken.expiresAt.getTime() <= Date.now()) {
      throw new InvalidPasswordResetToken()
    }

    const user = await this.userRepository.findById(resetToken.userId)
    if (!user) throw new InvalidPasswordResetToken()

    const passwordErrors = passwordStrengthErrors(input.password)
    if (passwordErrors.length > 0) throw new WeakPassword(passwordErrors)

    const passwordHash = await this.passwordHasher.hash(input.password)

    await this.tokenRepository.deleteByUserId(resetToken.userId)
    await this.userRepository.updatePassword(resetToken.userId, passwordHash)
  }
}
