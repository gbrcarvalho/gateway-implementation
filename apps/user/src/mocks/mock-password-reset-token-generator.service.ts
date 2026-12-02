import { Injectable } from '@nestjs/common'
import { GeneratedPasswordResetToken } from '../domain/password-reset.js'
import { PasswordResetTokenGenerator } from '../domain/outbound-ports.js'

@Injectable()
export class MockPasswordResetTokenGenerator implements PasswordResetTokenGenerator {
  private counter = 0

  generate(): GeneratedPasswordResetToken {
    this.counter += 1
    const token = `reset-token-${this.counter}`

    return { token, tokenHash: this.hash(token) }
  }

  hash(token: string): string {
    return `hash:${token}`
  }
}
