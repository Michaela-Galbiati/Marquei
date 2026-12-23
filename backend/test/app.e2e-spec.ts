import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Marquei API (e2e, seeded demo database)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });

  it('serves the health endpoint', () => request(app.getHttpServer()).get('/').expect(200).expect('Marquei API'));

  it('requires authentication for catalogue and agenda data', async () => {
    await request(app.getHttpServer()).get('/services').expect(401);
    await request(app.getHttpServer()).get('/professionals').expect(401);
    await request(app.getHttpServer()).get('/appointments/availability').expect(401);
  });

  it('authenticates the demo customer and returns their own agenda', async () => {
    const login = await request(app.getHttpServer()).post('/auth/login').send({
      email: 'customer@marquei.com', password: '123456',
    }).expect(201);
    expect(login.body.user.role).toBe('CUSTOMER');
    const result = await request(app.getHttpServer()).get('/appointments')
      .set('Authorization', 'Bearer ' + login.body.access_token).expect(200);
    expect(result.body.length).toBeGreaterThan(0);
    expect(result.body.every((row: { customerId: string }) => row.customerId === login.body.user.id)).toBe(true);
    await request(app.getHttpServer()).get('/imports').set('Authorization', 'Bearer ' + login.body.access_token).expect(403);
  });

  it('authenticates the manager and allows dashboard access', async () => {
    const login = await request(app.getHttpServer()).post('/auth/login').send({
      email: 'manager@marquei.com', password: '123456',
    }).expect(201);
    expect(login.body.user.role).toBe('MANAGER');
    await request(app.getHttpServer()).get('/dashboard/manager')
      .set('Authorization', 'Bearer ' + login.body.access_token).expect(200);
  });

  it('disables account creation and file uploads in hosted demo mode', async () => {
    const previous = process.env.PUBLIC_DEMO_MODE;
    process.env.PUBLIC_DEMO_MODE = 'true';
    try {
      const login = await request(app.getHttpServer()).post('/auth/login').send({
        email: 'manager@marquei.com', password: '123456',
      }).expect(201);
      await request(app.getHttpServer()).post('/auth/users')
        .set('Authorization', 'Bearer ' + login.body.access_token)
        .send({ name: 'Fictício', email: 'fiction@example.test', password: 'demo-only', role: 'CUSTOMER' })
        .expect(403);
      await request(app.getHttpServer()).post('/imports/customers')
        .set('Authorization', 'Bearer ' + login.body.access_token)
        .attach('file', Buffer.from('name,email\nFictício,fiction@example.test'), 'demo.csv')
        .expect(403);
    } finally {
      if (previous === undefined) delete process.env.PUBLIC_DEMO_MODE;
      else process.env.PUBLIC_DEMO_MODE = previous;
    }
  });

  afterAll(async () => { if (app) await app.close(); });
});
