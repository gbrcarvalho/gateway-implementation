import { PASSWORD_RESET_TOKEN_TTL_MS } from '../domain/password-reset.js'
import { PasswordResetNotifier } from '../domain/outbound-ports.js'
import { User } from '../domain/user.js'
import { InMemoryPasswordResetTokenRepository } from '../infra/in-memory-password-reset-token.repository.js'
import { MockPasswordResetNotifier } from '../mocks/mock-password-reset-notifier.service.js'
import { MockPasswordResetTokenGenerator } from '../mocks/mock-password-reset-token-generator.service.js'
import { MockUserRepository } from '../mocks/mock-user.repository.js'
import { RequestPasswordResetService } from './request-password-reset.service.js'

describe('Request password reset feature', () => {
  let service: RequestPasswordResetService
  let userRepository: MockUserRepository
  let tokenRepository: InMemoryPasswordResetTokenRepository
  let tokenGenerator: MockPasswordResetTokenGenerator
  let notifier: MockPasswordResetNotifier

  const user: User = {
    id: '1',
    email: 'user@email.com',
    password: 'hashed:0918273645',
  }

  beforeEach(() => {
    userRepository = new MockUserRepository()
    userRepository.seed([user])
    tokenRepository = new InMemoryPasswordResetTokenRepository()
    tokenGenerator = new MockPasswordResetTokenGenerator()
    notifier = new MockPasswordResetNotifier()
    service = new RequestPasswordResetService(
      userRepository,
      tokenRepository,
      tokenGenerator,
      notifier,
    )
  })

  it('should create a token and notify the user', async () => {
    await service.execute({ email: user.email })

    expect(notifier.messages).toHaveLength(1)

    const message = notifier.messages[0]
    expect(message.to).toBe(user.email)

    const storedToken = await tokenRepository.findByTokenHash(
      tokenGenerator.hash(message.token),
    )
    expect(storedToken).toMatchObject({ userId: user.id })
  })

  it('should store only the token hash', async () => {
    await service.execute({ email: user.email })

    const message = notifier.messages[0]
    const storedToken = await tokenRepository.findByTokenHash(
      tokenGenerator.hash(message.token),
    )

    expect(storedToken?.tokenHash).toBe(tokenGenerator.hash(message.token))
    expect(storedToken?.tokenHash).not.toBe(message.token)
  })

  it('should set the expiry to one hour from now', async () => {
    const before = Date.now()

    await service.execute({ email: user.email })

    const after = Date.now()
    const expiresAt = notifier.messages[0].expiresAt.getTime()

    expect(expiresAt).toBeGreaterThanOrEqual(before + PASSWORD_RESET_TOKEN_TTL_MS)
    expect(expiresAt).toBeLessThanOrEqual(after + PASSWORD_RESET_TOKEN_TTL_MS)
  })

  it('should normalize the email before searching', async () => {
    await service.execute({ email: '  USER@EMAIL.COM ' })

    expect(notifier.messages[0]?.to).toBe(user.email)
  })

  it('should do nothing when the email does not exist', async () => {
    await service.execute({ email: 'unknown@email.com' })

    expect(notifier.messages).toHaveLength(0)
    expect(
      await tokenRepository.findByTokenHash(tokenGenerator.hash('reset-token-1')),
    ).toBeUndefined()
  })

  it('should invalidate the previous token when a new one is requested', async () => {
    await service.execute({ email: user.email })
    const firstToken = notifier.messages[0].token

    await service.execute({ email: user.email })
    const secondToken = notifier.messages[1].token

    expect(
      await tokenRepository.findByTokenHash(tokenGenerator.hash(firstToken)),
    ).toBeUndefined()
    expect(
      await tokenRepository.findByTokenHash(tokenGenerator.hash(secondToken)),
    ).toBeDefined()
  })

  it('should not throw when the notifier fails', async () => {
    const failingNotifier: PasswordResetNotifier = {
      send: vi.fn().mockRejectedValue(new Error('smtp down')),
    }
    service = new RequestPasswordResetService(
      userRepository,
      tokenRepository,
      tokenGenerator,
      failingNotifier,
    )

    await expect(service.execute({ email: user.email })).resolves.toBeUndefined()
  })
})
