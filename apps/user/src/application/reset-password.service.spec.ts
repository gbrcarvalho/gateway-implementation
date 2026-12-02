import { InvalidPasswordResetToken, WeakPassword } from '../domain/errors.js'
import { User } from '../domain/user.js'
import { InMemoryPasswordResetTokenRepository } from '../infra/in-memory-password-reset-token.repository.js'
import { MockPasswordHasher } from '../mocks/mock-password-hasher.service.js'
import { MockPasswordResetTokenGenerator } from '../mocks/mock-password-reset-token-generator.service.js'
import { MockUserRepository } from '../mocks/mock-user.repository.js'
import { ResetPasswordService } from './reset-password.service.js'

describe('Reset password feature', () => {
  let service: ResetPasswordService
  let userRepository: MockUserRepository
  let tokenRepository: InMemoryPasswordResetTokenRepository
  let tokenGenerator: MockPasswordResetTokenGenerator

  const user: User = {
    id: '1',
    email: 'user@email.com',
    password: 'hashed:OldPass123!',
  }

  const validToken = 'reset-token-1'
  const validPassword = 'NewStr0ng!Pass'

  async function createToken(expiresAt = new Date(Date.now() + 60_000)) {
    await tokenRepository.save({
      userId: user.id,
      tokenHash: tokenGenerator.hash(validToken),
      expiresAt,
    })
  }

  beforeEach(() => {
    userRepository = new MockUserRepository()
    userRepository.seed([{ ...user }])
    tokenRepository = new InMemoryPasswordResetTokenRepository()
    tokenGenerator = new MockPasswordResetTokenGenerator()
    service = new ResetPasswordService(
      userRepository,
      tokenRepository,
      tokenGenerator,
      new MockPasswordHasher(),
    )
  })

  it('should update the password and consume the token', async () => {
    await createToken()

    await service.execute({ token: validToken, password: validPassword })

    const updatedUser = await userRepository.findById(user.id)
    expect(updatedUser?.password).toBe(`hashed:${validPassword}`)
    expect(
      await tokenRepository.findByTokenHash(tokenGenerator.hash(validToken)),
    ).toBeUndefined()
  })

  it('should not allow reusing a token', async () => {
    await createToken()
    await service.execute({ token: validToken, password: validPassword })

    await expect(
      service.execute({ token: validToken, password: 'OtherStr0ng!Pass' }),
    ).rejects.toThrow(InvalidPasswordResetToken)
  })

  it('should reject an unknown token', async () => {
    await expect(
      service.execute({ token: 'unknown-token', password: validPassword }),
    ).rejects.toThrow(InvalidPasswordResetToken)
  })

  it('should reject an expired token', async () => {
    await createToken(new Date(Date.now() - 1))

    await expect(
      service.execute({ token: validToken, password: validPassword }),
    ).rejects.toThrow(InvalidPasswordResetToken)

    const unchangedUser = await userRepository.findById(user.id)
    expect(unchangedUser?.password).toBe(user.password)
  })

  it('should reject a token whose user no longer exists', async () => {
    await createToken()
    userRepository.seed([])

    await expect(
      service.execute({ token: validToken, password: validPassword }),
    ).rejects.toThrow(InvalidPasswordResetToken)
  })

  it('should reject a weak password without consuming the token', async () => {
    await createToken()

    await expect(
      service.execute({ token: validToken, password: 'weak' }),
    ).rejects.toThrow(WeakPassword)

    expect(
      await tokenRepository.findByTokenHash(tokenGenerator.hash(validToken)),
    ).toBeDefined()

    const unchangedUser = await userRepository.findById(user.id)
    expect(unchangedUser?.password).toBe(user.password)
  })

  it('should return every password rule that was not met', async () => {
    await createToken()

    const error = await service
      .execute({ token: validToken, password: 'abc' })
      .catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(WeakPassword)
    expect((error as WeakPassword).reasons).toEqual(
      expect.arrayContaining([
        'Password must be at least 8 characters long',
        'Password must contain at least one uppercase letter',
        'Password must contain at least one number',
        'Password must contain at least one special character',
      ]),
    )
  })
})
