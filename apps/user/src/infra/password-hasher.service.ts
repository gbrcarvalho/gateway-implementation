import { Injectable } from '@nestjs/common'
import { compare, hash } from 'bcryptjs'
import { PasswordHasher } from '../domain/outbound-ports.js'

const SALT_ROUNDS = 10

@Injectable()
export class BcryptPasswordHasher implements PasswordHasher {
  async hash(password: string): Promise<string> {
    return hash(password, SALT_ROUNDS)
  }

  async compare(password: string, hashValue: string): Promise<boolean> {
    return compare(password, hashValue)
  }
}
