export type User = {
  id: string
  email: string
  password: string
}

export type TokenPayload = {
  sub: string
  email: string
  type: string
  iat: number
  exp: number
  jti: string
}

export type TokenGenerationData = {
  userId: string
  email: string
}
