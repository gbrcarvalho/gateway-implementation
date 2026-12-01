import { User } from "../domain/user.js";
import { TokenGenerationData } from "../domain/user.js";

export abstract class UserRepository {
  abstract findByEmail(email: string): Promise<User | undefined>
}

export abstract class TokenGenerator {
  abstract generate(tokenData: TokenGenerationData): string
}
