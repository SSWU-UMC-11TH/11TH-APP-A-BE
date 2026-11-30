// test/rating.e2e-spec.ts
import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Repository } from 'typeorm';
import { RatingController } from '../src/controller/rating.controller';
import { Rating } from '../src/entity/rating.entity';
import { RatingService } from '../src/service/rating.service';
import { createLoggedInMember, createTestApp } from './util/test-app';

describe('평점 API (통합 테스트)', () => {
  let app: INestApplication;
  let ratingRepository: Repository<Rating>;
  let authorization: string;

  beforeAll(async () => {
    const testApp = await createTestApp([RatingController], [RatingService]);
    app = testApp.app;
    ratingRepository = testApp.moduleFixture.get(getRepositoryToken(Rating));

    ({ authorization } = await createLoggedInMember(
      testApp.moduleFixture,
      'challenger@umc.com',
      '영화조아',
    ));
  });

  beforeEach(async () => {
    await ratingRepository.clear();
  });

  afterAll(async () => {
    await app.close();
  });

  it('토큰 없이 평점을 등록하면 401과 AUTH401_2를 응답하고 저장하지 않는다', async () => {
    const response = await request(app.getHttpServer())
      .post('/ratings')
      .send({ movieId: 550, score: 5 })
      .expect(401);

    expect(response.body.isSuccess).toBe(false);
    expect(response.body.code).toBe('AUTH401_2');
    expect(await ratingRepository.count()).toBe(0);
  });

  it('토큰을 담아 평점을 등록하면 201과 저장된 평점을 응답한다', async () => {
    const response = await request(app.getHttpServer())
      .post('/ratings')
      .set('Authorization', authorization)
      .send({ movieId: 550, score: 5, comment: '최고의 영화!' })
      .expect(201);

    expect(response.body.code).toBe('COMMON201');
    expect(response.body.result).toMatchObject({
      movieId: 550,
      score: 5,
      comment: '최고의 영화!',
    });
    expect(await ratingRepository.count()).toBe(1);
  });
});
