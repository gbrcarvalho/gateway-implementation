import { User, TokenGenerationData } from '../domain/user.js'

export abstract class UserRepository {
  abstract findByEmail(email: string): Promise<User | undefined>
  abstract create(user: Omit<User, 'id'>): Promise<User>
}

export abstract class TokenGenerator {
  abstract generate(tokenData: TokenGenerationData): string
}

export abstract class PasswordHasher {
  abstract hash(password: string): Promise<string>
  abstract compare(password: string, hash: string): Promise<boolean>
}
