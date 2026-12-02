export class InvalidCredentials extends Error {
  constructor() {
    super('Invalid credentials!')
  }
}

export class EmailAlreadyInUse extends Error {
  constructor() {
    super('Email already in use!')
  }
}

export class WeakPassword extends Error {
  readonly reasons: string[]

  constructor(reasons: string[]) {
    super('Weak password')
    this.reasons = reasons
  }
}

export class InvalidPasswordResetToken extends Error {
  constructor() {
    super('Invalid or expired password reset token')
  }
}
