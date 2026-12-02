import { TokenGeneratorService } from './token-generator.service.js'
import { JwtService } from '@nestjs/jwt'

describe('TokenGeneratorService', () => {
  const secret = 'uma-chave-super-secreta-armazenada-de-forma-super-segura'
  let jwt: JwtService
  let service: TokenGeneratorService

  beforeEach(() => {
    jwt = new JwtService({ secret, signOptions: { expiresIn: '1h' } })
    service = new TokenGeneratorService(jwt)
  })

  it('should generate a signed token with the expected claims', () => {
    const token = service.generate({ email: 'person@email.com', userId: '9' })

    const payload = jwt.verify(token)

    expect(payload).toMatchObject({
      email: 'person@email.com',
      sub: '9',
      type: 'admin',
    })
    expect(payload.jti).toBeTypeOf('string')
    expect(payload.exp - payload.iat).toBe(3600)
  })

  it('should generate a unique jti for each token', () => {
    const data = { email: 'person@email.com', userId: '9' }

    const a = jwt.decode(service.generate(data))
    const b = jwt.decode(service.generate(data))

    expect(a.jti).not.toBe(b.jti)
  })

  it('should not be verifiable with a different secret', () => {
    const token = service.generate({ email: 'person@email.com', userId: '9' })
    const other = new JwtService({ secret: 'outra-chave' })

    expect(() => other.verify(token)).toThrow()
  })
})
