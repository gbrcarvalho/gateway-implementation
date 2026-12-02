import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { UserController } from './user.controller.js';
import { LoginUserService } from '../application/login-user.service.js';
import { CreateUserService } from '../application/create-user.service.js';
import { RequestPasswordResetService } from '../application/request-password-reset.service.js';
import { ResetPasswordService } from '../application/reset-password.service.js';
import {
  EmailAlreadyInUse,
  InvalidPasswordResetToken,
  WeakPassword,
} from '../domain/errors.js';

describe('User endpoints', () => {
  let app: INestApplication;
  const loginService = { execute: vi.fn() }
  const createUserService = { execute: vi.fn() }
  const requestPasswordResetService = { execute: vi.fn() }
  const resetPasswordService = { execute: vi.fn() }

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        { provide: LoginUserService, useValue: loginService },
        { provide: CreateUserService, useValue: createUserService },
        { provide: RequestPasswordResetService, useValue: requestPasswordResetService },
        { provide: ResetPasswordService, useValue: resetPasswordService },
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

  describe('POST /user/forgot-password', () => {
    const valid = { email: 'a@b.co' };
    const genericMessage = 'If the email exists, a reset link has been sent.';

    it('retorna 202 com mensagem generica', async () => {
      requestPasswordResetService.execute.mockResolvedValue(undefined);

      await request(app.getHttpServer())
        .post('/user/forgot-password')
        .send(valid)
        .expect(202, { message: genericMessage });

      expect(requestPasswordResetService.execute).toHaveBeenCalledWith(valid);
    });

    it('retorna 202 mesmo quando o servico nao encontra o email', async () => {
      requestPasswordResetService.execute.mockResolvedValue(undefined);

      await request(app.getHttpServer())
        .post('/user/forgot-password')
        .send({ email: 'unknown@email.com' })
        .expect(202, { message: genericMessage });
    });

    it.each([
      ['email invalido', { email: 'abc' }],
      ['sem email', {}],
      ['email não é string', { email: 123 }],
    ])('retorna 400: %s', async (_, body) => {
      await request(app.getHttpServer())
        .post('/user/forgot-password')
        .send(body)
        .expect(400);

      expect(requestPasswordResetService.execute).not.toHaveBeenCalled();
    });
  })

  describe('POST /user/reset-password', () => {
    const valid = { token: 'reset-token', password: 'NewStr0ng!Pass' };

    it('retorna 200 com mensagem de sucesso', async () => {
      resetPasswordService.execute.mockResolvedValue(undefined);

      await request(app.getHttpServer())
        .post('/user/reset-password')
        .send(valid)
        .expect(200, { message: 'Password updated successfully.' });

      expect(resetPasswordService.execute).toHaveBeenCalledWith(valid);
    });

    it.each([
      ['sem token', { password: valid.password }],
      ['sem senha', { token: valid.token }],
      ['token não é string', { ...valid, token: 123 }],
      ['senha não é string', { ...valid, password: 123 }],
    ])('retorna 400: %s', async (_, body) => {
      await request(app.getHttpServer())
        .post('/user/reset-password')
        .send(body)
        .expect(400);

      expect(resetPasswordService.execute).not.toHaveBeenCalled();
    });

    it('retorna 400 quando o token e invalido ou expirado', async () => {
      resetPasswordService.execute.mockRejectedValue(new InvalidPasswordResetToken());

      const response = await request(app.getHttpServer())
        .post('/user/reset-password')
        .send(valid)
        .expect(400);

      expect(response.body).toMatchObject({
        statusCode: 400,
        message: 'Invalid or expired password reset token',
      });
    });

    it('retorna 422 quando a senha e fraca', async () => {
      const reasons = ['Password must contain at least one number'];
      resetPasswordService.execute.mockRejectedValue(new WeakPassword(reasons));

      const response = await request(app.getHttpServer())
        .post('/user/reset-password')
        .send(valid)
        .expect(422);

      expect(response.body).toMatchObject({
        statusCode: 422,
        message: reasons,
      });
    });
  })
});
