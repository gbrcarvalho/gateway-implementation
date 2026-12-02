import { Injectable } from '@nestjs/common'
import { PASSWORD_RESET_TOKEN_TTL_MS } from '../domain/password-reset.js'
import {
  PasswordResetNotifier,
  PasswordResetTokenGenerator,
  PasswordResetTokenRepository,
  UserRepository,
} from '../domain/outbound-ports.js'

export type RequestPasswordResetInput = {
  email: string
}

@Injectable()
export class RequestPasswordResetService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenRepository: PasswordResetTokenRepository,
    private readonly tokenGenerator: PasswordResetTokenGenerator,
    private readonly notifier: PasswordResetNotifier,
  ) {}

  async execute(input: RequestPasswordResetInput): Promise<void> {
    const email = input.email.trim().toLowerCase()
    const user = await this.userRepository.findByEmail(email)

    if (!user) return

    await this.tokenRepository.deleteByUserId(user.id)

    const { token, tokenHash } = this.tokenGenerator.generate()
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS)

    await this.tokenRepository.save({
      userId: user.id,
      tokenHash,
      expiresAt,
    })

    try {
      await this.notifier.send({ to: user.email, token, expiresAt })
    } catch {
      // Delivery failures must not reveal whether the email exists.
    }
  }
}
