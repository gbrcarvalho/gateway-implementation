import { CryptoPasswordResetTokenGenerator } from './password-reset-token-generator.service.js'

describe('Crypto password reset token generator', () => {
  const generator = new CryptoPasswordResetTokenGenerator()

  it('should generate unique tokens', () => {
    const first = generator.generate()
    const second = generator.generate()

    expect(first.token).not.toBe(second.token)
    expect(first.tokenHash).not.toBe(second.tokenHash)
  })

  it('should produce a deterministic sha-256 hash', () => {
    const { token, tokenHash } = generator.generate()

    expect(generator.hash(token)).toBe(tokenHash)
    expect(tokenHash).toMatch(/^[a-f0-9]{64}$/)
  })

  it('should not expose the raw token in the hash', () => {
    const { token, tokenHash } = generator.generate()

    expect(tokenHash).not.toBe(token)
    expect(tokenHash).not.toContain(token)
  })
})
