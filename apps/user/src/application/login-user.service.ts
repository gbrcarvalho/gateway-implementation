import { Injectable } from '@nestjs/common';
import { InvalidCredentials } from '../domain/errors.js';
import { PasswordHasher, UserRepository, TokenGenerator } from '../domain/outbound-ports.js';

export type LoginUserCredentials = {
  email: string
  password: string
}

export type LoginToken = {
  type: 'Bearer'
  accessToken: string
}

@Injectable()
export class LoginUserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly tokenGenerator: TokenGenerator,
    private readonly passwordHasher: PasswordHasher,
  ) { }

  async execute(credentials: LoginUserCredentials): Promise<LoginToken> {
    const { password } = credentials
    const email = credentials.email.trim().toLowerCase()
    const existingUser = await this.userRepository.findByEmail(email)

    if (!existingUser) throw new InvalidCredentials()

    const passwordMatches = await this.passwordHasher.compare(password, existingUser.password)
    if (!passwordMatches) throw new InvalidCredentials()

    const accessToken = this.tokenGenerator.generate({
      userId: existingUser.id,
      email: existingUser.email
    })

    return {
      type: 'Bearer',
      accessToken: accessToken
    }
  }
}
