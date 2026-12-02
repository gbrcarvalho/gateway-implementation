export class InvalidCredentials extends Error {
  constructor() {
    super('Invalid credentials!')
  }
}

export class TokenRevoked extends Error {
  constructor() {
    super('Token is Revoked')
  }
}
