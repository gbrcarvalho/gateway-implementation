import { Injectable } from '@nestjs/common'
import { hashSync } from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { User } from '../domain/user.js'
import { UserRepository } from '../domain/outbound-ports.js'

const SALT_ROUNDS = 10

function defaultUsers(): User[] {
  return [
    {
      id: '1',
      email: 'user@email.com',
      password: hashSync('0918273645', SALT_ROUNDS),
    },
  ]
}

@Injectable()
export class MockUserRepository implements UserRepository {
  private db?: User[]

  seed(users: User[]): void {
    this.db = [...users]
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const user = this.users.find((u) => u.email === email)

    return user
  }

  async findById(id: string): Promise<User | undefined> {
    return this.users.find((u) => u.id === id)
  }

  async create(user: Omit<User, 'id'>): Promise<User> {
    const createdUser: User = {
      id: randomUUID(),
      ...user,
    }

    this.users.push(createdUser)

    return createdUser
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    const user = this.users.find((u) => u.id === id)
    if (!user) return

    user.password = passwordHash
  }

  private get users(): User[] {
    this.db ??= defaultUsers()

    return this.db
  }
}
