import { TokenRevoked } from "../domain/errors.js"
import { RevokedTokenRepository } from "../domain/outbound-ports.js"

export class LogoutUserService {
  constructor(private readonly tokenRepository: RevokedTokenRepository) {}
  execute(jti: string, exp: number) {
    const isRevoked = this.tokenRepository.isRevoked(jti)
    if (isRevoked) throw new TokenRevoked()

    this.tokenRepository.revoke(jti, exp)
  }
}
