import { PasswordResetToken } from '../domain/password-reset.js'
import { InMemoryPasswordResetTokenRepository } from './in-memory-password-reset-token.repository.js'

function createToken(overrides: Partial<PasswordResetToken> = {}): PasswordResetToken {
  return {
    userId: '1',
    tokenHash: 'hash-1',
    expiresAt: new Date(Date.now() + 60_000),
    ...overrides,
  }
}

describe('InMemoryPasswordResetTokenRepository', () => {
  let repository: InMemoryPasswordResetTokenRepository

  beforeEach(() => {
    repository = new InMemoryPasswordResetTokenRepository()
  })

  it('should save and find a token by hash', async () => {
    const token = createToken()

    await repository.save(token)

    expect(await repository.findByTokenHash('hash-1')).toEqual(token)
  })

  it('should return undefined for an unknown hash', async () => {
    expect(await repository.findByTokenHash('unknown')).toBeUndefined()
  })

  it('should delete every token from a user', async () => {
    await repository.save(createToken({ tokenHash: 'hash-1' }))
    await repository.save(createToken({ tokenHash: 'hash-2' }))
    await repository.save(createToken({ tokenHash: 'hash-3', userId: '2' }))

    await repository.deleteByUserId('1')

    expect(await repository.findByTokenHash('hash-1')).toBeUndefined()
    expect(await repository.findByTokenHash('hash-2')).toBeUndefined()
    expect(await repository.findByTokenHash('hash-3')).toBeDefined()
  })

  it('should remove expired tokens when saving a new one', async () => {
    await repository.save(
      createToken({ tokenHash: 'expired', expiresAt: new Date(Date.now() - 1) }),
    )
    await repository.save(createToken({ tokenHash: 'fresh' }))

    expect(await repository.findByTokenHash('expired')).toBeUndefined()
    expect(await repository.findByTokenHash('fresh')).toBeDefined()
  })
})
