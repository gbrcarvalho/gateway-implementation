import { Injectable, Logger } from '@nestjs/common'
import { PasswordResetMessage } from '../../domain/password-reset.js'
import { PasswordResetNotifier } from '../../domain/outbound-ports.js'
import { buildPasswordResetLink } from '../password-reset-link.js'

@Injectable()
export class ConsolePasswordResetNotifier implements PasswordResetNotifier {
  private readonly logger = new Logger(ConsolePasswordResetNotifier.name)

  async send(message: PasswordResetMessage): Promise<void> {
    const link = buildPasswordResetLink(message.token)

    this.logger.log(
      `Password reset link for ${message.to}: ${link} (expires at ${message.expiresAt.toISOString()})`,
    )
  }
}
