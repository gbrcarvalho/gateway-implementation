import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing"
import { JwtService } from "@nestjs/jwt";
import { GatewayModule } from "./gateway.module.js";
import request from 'supertest'
import nock from 'nock'

let app: INestApplication;
let jwt: JwtService;

beforeAll(async () => {
  const module = await Test.createTestingModule({ imports: [GatewayModule] }).compile();
  jwt = module.get(JwtService);
  app = module.createNestApplication();
  await app.init();
});

afterEach(() => nock.cleanAll());
afterAll(() => app.close());

it('should return ok when GET /health', async () => {
  const res = await request(app.getHttpServer())
    .get('/health')
    .expect(200, {
      health: 'ok'
    }); // isso é um DTO, tratar como tal, criando um arquivo para ele

  expect(res.status).toBe(200);
  expect(res.body).toEqual({
    health: 'ok'
  })
});

it('should -> host:gateway_port/auth/login to host:users_port/user/login', async () => {
  const destiny = nock('http://localhost:4002/')
    .post('/user/login', {})
    .reply(200, {});

  await request(app.getHttpServer())
    .post('/auth/login')
    .send({})
    .expect(200, {});

  expect(destiny.isDone()).toBe(true);
});

it('should -> host:gateway_port/auth/login to host:users_port/user/login with error', async () => {
  const destiny = nock('http://localhost:4002/')
    .post('/user/login', {})
    .reply(401, { statusCode: 401, message: 'Unauthorized' });

  const res = await request(app.getHttpServer())
    .post('/auth/login').send({})

  expect(res.status).toBe(401);
  expect(destiny.isDone()).toBe(true);
});

describe('POST /auth/logout', () => {
  const signToken = () =>
    jwt.sign({ sub: '1', email: 'user@email.com', type: 'admin', jti: 'token-id' });

  it('should -> host:gateway_port/auth/logout to host:users_port/user/logout', async () => {
    const destiny = nock('http://localhost:4002/')
      .post('/user/logout', (body: any) => body.jti === 'token-id' && typeof body.exp === 'number')
      .reply(200, {});

    await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Authorization', `Bearer ${signToken()}`)
      .expect(200, {});

    expect(destiny.isDone()).toBe(true);
  });

  it('should return 401 when authorization header is missing', async () => {
    await request(app.getHttpServer()).post('/auth/logout').expect(401);
  });

  it('should return 401 when token is invalid', async () => {
    await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Authorization', 'Bearer invalid-token')
      .expect(401);
  });
});
