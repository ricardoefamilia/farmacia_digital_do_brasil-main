import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('ApplicationInfoController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/applicationInfo (GET)', () => {
    return request(app.getHttpServer())
      .get('/applicationInfo')
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('application');
        expect(res.body).toHaveProperty('timestamp');
        expect(res.body).toHaveProperty('database');
        expect(res.body.database).toHaveProperty('connected');
        expect(res.body).toHaveProperty('redis');
        expect(res.body.redis).toHaveProperty('connected');
        expect(res.body).toHaveProperty('status');
      });
  });

  it('/applicationInfo/alive (GET)', () => {
    return request(app.getHttpServer())
      .get('/applicationInfo/alive')
      .expect(200)
      .expect({ status: 'UP' });
  });
});
