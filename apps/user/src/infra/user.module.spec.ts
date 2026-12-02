import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { UserController } from './user.controller.js';
import { LoginUserService } from '../application/login-user.service.js';
import { LogoutUserService } from '../application/logout-user.service.js';

describe('POST /user/login', () => {
  let app: INestApplication;
  const loginService = { execute: vi.fn() }
  const logoutService = { execute: vi.fn() }

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        { provide: LoginUserService, useValue: loginService },
        { provide: LogoutUserService, useValue: logoutService }
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe())
    await app.init();
  });

  beforeEach(() => vi.resetAllMocks());
  afterAll(() => app.close());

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
});
