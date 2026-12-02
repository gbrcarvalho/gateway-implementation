import { Injectable } from '@nestjs/common'
import { createHash, randomBytes } from 'node:crypto'
import { GeneratedPasswordResetToken } from '../domain/password-reset.js'
import { PasswordResetTokenGenerator } from '../domain/outbound-ports.js'

const TOKEN_BYTES = 32

@Injectable()
export class CryptoPasswordResetTokenGenerator implements PasswordResetTokenGenerator {
  generate(): GeneratedPasswordResetToken {
    const token = randomBytes(TOKEN_BYTES).toString('base64url')

    return { token, tokenHash: this.hash(token) }
  }

  hash(token: string): string {
    return createHash('sha256').update(token).digest('hex')
  }
}
