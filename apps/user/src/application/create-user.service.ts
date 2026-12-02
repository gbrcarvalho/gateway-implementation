import { Injectable } from '@nestjs/common'
import { EmailAlreadyInUse, WeakPassword } from '../domain/errors.js'
import { PasswordHasher, UserRepository } from '../domain/outbound-ports.js'
import { passwordStrengthErrors } from '../domain/password-policy.js'

export type CreateUserInput = {
  email: string
  password: string
}

export type CreatedUser = {
  id: string
  email: string
}

@Injectable()
export class CreateUserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: CreateUserInput): Promise<CreatedUser> {
    const email = input.email.trim().toLowerCase()
    const { password } = input

    const passwordErrors = passwordStrengthErrors(password)
    if (passwordErrors.length > 0) throw new WeakPassword(passwordErrors)

    const existingUser = await this.userRepository.findByEmail(email)
    if (existingUser) throw new EmailAlreadyInUse()

    const passwordHash = await this.passwordHasher.hash(password)
    const user = await this.userRepository.create({
      email,
      password: passwordHash,
    })

    return {
      id: user.id,
      email: user.email,
    }
  }
}
