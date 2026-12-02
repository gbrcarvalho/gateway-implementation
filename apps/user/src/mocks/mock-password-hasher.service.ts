import { Injectable } from '@nestjs/common'
import { PasswordHasher } from '../domain/outbound-ports.js'

const HASH_PREFIX = 'hashed:'

@Injectable()
export class MockPasswordHasher implements PasswordHasher {
  async hash(password: string): Promise<string> {
    return `${HASH_PREFIX}${password}`
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return hash === `${HASH_PREFIX}${password}`
  }
}
