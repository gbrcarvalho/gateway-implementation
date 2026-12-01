import { Injectable } from '@nestjs/common';
import { InvalidCredentials } from '../domain/errors.js';
import { UserRepository, TokenGenerator } from '../domain/outbound-ports.js';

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
    private readonly tokenGenerator: TokenGenerator
  ) { }

  async execute(credentials: LoginUserCredentials): Promise<LoginToken> {
    const { email, password } = credentials
    const existingUser = await this.userRepository.findByEmail(email)

    if (!existingUser) throw new InvalidCredentials()
    if (existingUser.password != password) throw new InvalidCredentials()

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
