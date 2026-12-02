import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { UserController } from './user.controller.js';
import { LoginUserService } from '../application/login-user.service.js';
import { CreateUserService } from '../application/create-user.service.js';
import { EmailAlreadyInUse, WeakPassword } from '../domain/errors.js';

describe('User endpoints', () => {
  let app: INestApplication;
  const loginService = { execute: vi.fn() }
  const createUserService = { execute: vi.fn() }

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        { provide: LoginUserService, useValue: loginService },
        { provide: CreateUserService, useValue: createUserService },
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe())
    await app.init();
  });

  beforeEach(() => vi.resetAllMocks());
  afterAll(() => app.close());

  describe('POST /user/login', () => {
    const valid = { email: 'a@b.co', password: '123456' };

    it('retorna 200 com payload valido', async () => {
      const result = { type: 'Bearer', accessToken: 'token' };
      loginService.execute.mockResolvedValue(result);

      await request(app.getHttpServer())
        .post('/user/login')
        .send(valid)
        .expect(200, result);

      expect(loginService.execute).toHaveBeenCalledWith(valid);
    });

    it.each([
      ['email invalido', { ...valid, email: 'abc' }],
      ['sem email', { password: '123456' }],
      ['sem senha', { email: 'a@b.com' }],
      ['senha não é string', { ...valid, password: 123 }],
    ])('retorna 400: %s', async (_, body) => {
      await request(app.getHttpServer()).post('/user/login').send(body).expect(400);

      expect(loginService.execute).not.toHaveBeenCalled();
    });
  })

  describe('POST /user/register', () => {
    const valid = { email: 'a@b.co', password: 'Str0ng!Pass' };

    it('retorna 201 com id e email', async () => {
      const result = { id: '1', email: valid.email };
      createUserService.execute.mockResolvedValue(result);

      await request(app.getHttpServer())
        .post('/user/register')
        .send(valid)
        .expect(201, result);

      expect(createUserService.execute).toHaveBeenCalledWith(valid);
    });

    it.each([
      ['email invalido', { ...valid, email: 'abc' }],
      ['sem email', { password: 'Str0ng!Pass' }],
      ['sem senha', { email: 'a@b.co' }],
      ['senha não é string', { ...valid, password: 123 }],
    ])('retorna 400: %s', async (_, body) => {
      await request(app.getHttpServer()).post('/user/register').send(body).expect(400);

      expect(createUserService.execute).not.toHaveBeenCalled();
    });

    it('retorna 409 quando o email ja esta em uso', async () => {
      createUserService.execute.mockRejectedValue(new EmailAlreadyInUse());

      const response = await request(app.getHttpServer())
        .post('/user/register')
        .send(valid)
        .expect(409);

      expect(response.body).toMatchObject({
        statusCode: 409,
        message: 'Email already in use!',
      });
    });

    it('retorna 422 quando a senha e fraca', async () => {
      const reasons = ['Password must contain at least one number'];
      createUserService.execute.mockRejectedValue(new WeakPassword(reasons));

      const response = await request(app.getHttpServer())
        .post('/user/register')
        .send(valid)
        .expect(422);

      expect(response.body).toMatchObject({
        statusCode: 422,
        message: reasons,
      });
    });
  })
});
