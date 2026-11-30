import { InvalidCredentials } from "./errors.js"
import { LoginUserCredentials, LoginUserService } from "./login-user.service.js"

describe('Login Feature', () => {
  let loginService: LoginUserService
  const validCredentials: LoginUserCredentials = {
    email: 'user@email.com',
    password: '0918273645'
  }

  const wrongPassword: LoginUserCredentials = {
    email: 'user@email.com',
    password: 'wrong'
  }

  const nonExistingEmail: LoginUserCredentials = {
    email: 'u@email.com',
    password: 'whatever'
  }

  beforeEach(() => {
    loginService = new LoginUserService()
  })

  it('should return an access token when login succesful', () => {
    const token = loginService.execute(validCredentials)
    expect(token.type).toBe('Bearer')
    expect(token.accessToken).toBeTypeOf('string')
  })

  it('should throw an error when wrong password', () => {
    expect(() => loginService.execute(wrongPassword)).toThrow(InvalidCredentials)
  })

  it('should throw an error when non existing email', () => {
    expect(() => loginService.execute(nonExistingEmail)).toThrow(InvalidCredentials)
  })
})
