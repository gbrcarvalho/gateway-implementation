import { EmailAlreadyInUse, WeakPassword } from '../domain/errors.js'
import { CreateUserService, CreateUserInput } from './create-user.service.js'
import { MockUserRepository } from '../mocks/mock-user.repository.js'
import { MockPasswordHasher } from '../mocks/mock-password-hasher.service.js'

describe('Create user feature', () => {
  let createUserService: CreateUserService
  let userRepository: MockUserRepository

  const validInput: CreateUserInput = {
    email: 'new-user@email.com',
    password: 'Str0ng!Pass',
  }

  beforeEach(() => {
    userRepository = new MockUserRepository()
    userRepository.seed([])
    createUserService = new CreateUserService(
      userRepository,
      new MockPasswordHasher(),
    )
  })

  it('should create a user and return its id and email', async () => {
    const createdUser = await createUserService.execute(validInput)

    expect(createdUser.id).toBeTypeOf('string')
    expect(createdUser.email).toBe(validInput.email)
  })

  it('should store only the password hash', async () => {
    await createUserService.execute(validInput)

    const storedUser = await userRepository.findByEmail(validInput.email)

    expect(storedUser?.password).toBe(`hashed:${validInput.password}`)
    expect(storedUser?.password).not.toBe(validInput.password)
  })

  it('should normalize the email before saving', async () => {
    const createdUser = await createUserService.execute({
      ...validInput,
      email: '  NEW-USER@EMAIL.COM ',
    })

    expect(createdUser.email).toBe('new-user@email.com')
    expect(await userRepository.findByEmail('new-user@email.com')).toBeDefined()
  })

  it('should accept a password with exactly 72 characters', async () => {
    const password = `Aa1!${'x'.repeat(68)}`

    await expect(
      createUserService.execute({ ...validInput, password }),
    ).resolves.toMatchObject({ email: validInput.email })
  })

  it('should throw an error when the email is already in use', async () => {
    await createUserService.execute(validInput)

    await expect(createUserService.execute(validInput)).rejects.toThrow(
      EmailAlreadyInUse,
    )
  })

  it.each([
    ['shorter than 8 characters', 'Ab1!'],
    ['longer than 72 characters', `Aa1!${'x'.repeat(69)}`],
    ['without an uppercase letter', 'str0ng!pass'],
    ['without a lowercase letter', 'STR0NG!PASS'],
    ['without a number', 'Strong!Pass'],
    ['without a special character', 'Str0ngPass'],
  ])('should throw an error when the password is %s', async (_, password) => {
    await expect(
      createUserService.execute({ ...validInput, password }),
    ).rejects.toThrow(WeakPassword)

    expect(await userRepository.findByEmail(validInput.email)).toBeUndefined()
  })

  it('should return every password rule that was not met', async () => {
    const error = await createUserService
      .execute({ ...validInput, password: 'abc' })
      .catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(WeakPassword)
    expect((error as WeakPassword).reasons).toEqual(
      expect.arrayContaining([
        'Password must be at least 8 characters long',
        'Password must contain at least one uppercase letter',
        'Password must contain at least one number',
        'Password must contain at least one special character',
      ]),
    )
  })
})
