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

@Injectable()
export class AppService {
  constructor() {}

  getHello(): string {
    return 'Hello World!';
  }

  login(credentials: { email: string, password: string }) {
    const { email, password } = credentials
    const existingUser = findByEmail(email)

    if (!existingUser) throw new InvalidCredentials()
    if (existingUser.password != password) throw new InvalidCredentials()

    return {
      accessToken: 'fucking-token',
      type: 'Bearer'
    }
  }
}
