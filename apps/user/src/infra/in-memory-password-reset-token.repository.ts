import { Injectable } from '@nestjs/common'
import { PasswordResetToken } from '../domain/password-reset.js'
import { PasswordResetTokenRepository } from '../domain/outbound-ports.js'

@Injectable()
export class InMemoryPasswordResetTokenRepository implements PasswordResetTokenRepository {
  private tokens: PasswordResetToken[] = []

  async save(token: PasswordResetToken): Promise<void> {
    this.removeExpired()
    this.tokens.push(token)
  }

  async findByTokenHash(tokenHash: string): Promise<PasswordResetToken | undefined> {
    return this.tokens.find((token) => token.tokenHash === tokenHash)
  }

  async deleteByUserId(userId: string): Promise<void> {
    this.tokens = this.tokens.filter((token) => token.userId !== userId)
  }

  private removeExpired(): void {
    const now = Date.now()
    this.tokens = this.tokens.filter((token) => token.expiresAt.getTime() > now)
  }
}
