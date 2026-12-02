export type TokenPayload = {
  sub: string
  email: string
  type: string
  jti: string
  exp: number
  iat?: number
}

export abstract class TokenVerificator {
  abstract verify(token: string): TokenPayload
}

export abstract class RevokedTokenRepository {
  abstract revoke(jti: string, exp: number): void
  abstract isRevoked(jti: string): boolean
}
