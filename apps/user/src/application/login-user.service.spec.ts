import { InvalidCredentials } from "../domain/errors.js"
import { LoginUserCredentials, LoginUserService } from "./login-user.service.js"
import { MockUserRepository } from "../mocks/mock-user.repository.js"
import { MockTokenGenerator } from "../mocks/mock-token-generator.service.js"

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
    loginService = new LoginUserService(
      new MockUserRepository(),
      new MockTokenGenerator()
    )
  })

  it('should return an access token when login succesful', async () => {
    const token = await loginService.execute(validCredentials)
    expect(token.type).toBe('Bearer')
    expect(token.accessToken).toBeTypeOf('string')
  })

  it('should throw an error when wrong password', async () => {
    await expect(() => loginService.execute(wrongPassword)).rejects.toThrow(InvalidCredentials)
  })

  it('should throw an error when non existing email', async () => {
    await expect(() => loginService.execute(nonExistingEmail)).rejects.toThrow(InvalidCredentials)
  })
})
