import { User, TokenGenerationData } from '../domain/user.js'
import { GeneratedPasswordResetToken, PasswordResetMessage, PasswordResetToken } from './password-reset.js'

export abstract class UserRepository {
  abstract findByEmail(email: string): Promise<User | undefined>
  abstract findById(id: string): Promise<User | undefined>
  abstract create(user: Omit<User, 'id'>): Promise<User>
  abstract updatePassword(id: string, passwordHash: string): Promise<void>
}

export abstract class TokenGenerator {
  abstract generate(tokenData: TokenGenerationData): string
}

export abstract class PasswordHasher {
  abstract hash(password: string): Promise<string>
  abstract compare(password: string, hash: string): Promise<boolean>
}

export abstract class PasswordResetTokenRepository {
  abstract save(token: PasswordResetToken): Promise<void>
  abstract findByTokenHash(tokenHash: string): Promise<PasswordResetToken | undefined>
  abstract deleteByUserId(userId: string): Promise<void>
}

export abstract class PasswordResetTokenGenerator {
  abstract generate(): GeneratedPasswordResetToken
  abstract hash(token: string): string
}

export abstract class PasswordResetNotifier {
  abstract send(message: PasswordResetMessage): Promise<void>
}
