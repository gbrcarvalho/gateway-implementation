import { Injectable } from "@nestjs/common"
import { User } from "../domain/user.js"
import { UserRepository } from "../domain/outbound-ports.js"

@Injectable()
export class MockUserRepository implements UserRepository {
  private readonly db: User[] = [
    {
      id: '1',
      email: 'user@email.com',
      password: '0918273645'
    }
  ]

  async findByEmail(email: string): Promise<User | undefined> {
    const user = this.db.find(u => u.email == email)

    return user
  }
}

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
