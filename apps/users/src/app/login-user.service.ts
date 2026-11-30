import { Injectable } from '@nestjs/common';
import { InvalidCredentials } from './errors.js';

const Users = [
  {
    email: 'user@email.com',
    password: '0918273645'
  }
]

function findByEmail(email: string) {
  const user = Users.find(u => u.email == email)

  return user
}

export type LoginUserCredentials = {
  email: string,
  password: string
}

export type LoginToken = {
  type: 'Bearer',
  accessToken: string
}

@Injectable()
export class LoginUserService {
  constructor() {}

  execute(credentials: LoginUserCredentials): LoginToken {
    const { email, password } = credentials
    const existingUser = findByEmail(email)

    if (!existingUser) throw new InvalidCredentials()
    if (existingUser.password != password) throw new InvalidCredentials()

    return {
      type: 'Bearer',
      accessToken: 'fucking-token'
    }
  }
}
