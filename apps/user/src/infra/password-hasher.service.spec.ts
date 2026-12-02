import { BcryptPasswordHasher } from './password-hasher.service.js'

describe('BcryptPasswordHasher', () => {
  const passwordHasher = new BcryptPasswordHasher()
  const password = 'Str0ng!Pass'

  it('should hash a password without keeping it in clear', async () => {
    const passwordHash = await passwordHasher.hash(password)

    expect(passwordHash).not.toBe(password)
    expect(passwordHash).toMatch(/^\$2[aby]\$/)
  })

  it('should compare a password with its hash', async () => {
    const passwordHash = await passwordHasher.hash(password)

    await expect(passwordHasher.compare(password, passwordHash)).resolves.toBe(true)
    await expect(passwordHasher.compare('Wr0ng!Pass', passwordHash)).resolves.toBe(false)
  })

  it('should generate a different hash for the same password', async () => {
    const firstHash = await passwordHasher.hash(password)
    const secondHash = await passwordHasher.hash(password)

    expect(firstHash).not.toBe(secondHash)
  })
})
