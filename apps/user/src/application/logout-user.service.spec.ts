import { TokenRevoked } from "../domain/errors.js"
import { LogoutUserService } from "./logout-user.service.js"
import { MockRevokedTokenRepository } from "../mocks/mock-revoked-token.repository.js"

describe('Logout Feature', () => {
  let logoutService: LogoutUserService
  let tokenRepository: MockRevokedTokenRepository

  const jti = 'token-id'
  const exp = 1893456000

  beforeEach(() => {
    tokenRepository = new MockRevokedTokenRepository()
    logoutService = new LogoutUserService(tokenRepository)
  })

  it('should revoke the token when logout successful', () => {
    logoutService.execute(jti, exp)

    expect(tokenRepository.isRevoked(jti)).toBe(true)
    expect(tokenRepository.revokedTokens.get(jti)).toBe(exp)
  })

  it('should throw an error when token is already revoked', () => {
    logoutService.execute(jti, exp)

    expect(() => logoutService.execute(jti, exp)).toThrow(TokenRevoked)
  })

  it('should not revoke again when token is already revoked', () => {
    logoutService.execute(jti, exp)
    const revoke = vi.spyOn(tokenRepository, 'revoke')

    expect(() => logoutService.execute(jti, exp)).toThrow(TokenRevoked)
    expect(revoke).not.toHaveBeenCalled()
  })
})
