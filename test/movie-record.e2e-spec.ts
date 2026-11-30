// test/movie-record.e2e-spec.ts
import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { FindOneOptions, ObjectLiteral, Repository } from 'typeorm';
import { MovieRecordController } from '../src/controller/movie-record.controller';
import { Favorite } from '../src/entity/favorite.entity';
import { Member } from '../src/entity/member.entity';
import { Rating } from '../src/entity/rating.entity';
import { MovieRecordService } from '../src/service/movie-record.service';
import { createLoggedInMember, createTestApp } from './util/test-app';

describe('영화 기록 API 트랜잭션 (통합 테스트)', () => {
  let app: INestApplication;
  let ratingRepository: Repository<Rating>;
  let favoriteRepository: Repository<Favorite>;
  let member: Member;
  let authorization: string;

  beforeAll(async () => {
    const testApp = await createTestApp(
      [MovieRecordController],
      [MovieRecordService],
    );
    app = testApp.app;
    ratingRepository = testApp.moduleFixture.get(getRepositoryToken(Rating));
    favoriteRepository = testApp.moduleFixture.get(
      getRepositoryToken(Favorite),
    );

    ({ member, authorization } = await createLoggedInMember(
      testApp.moduleFixture,
      'challenger@umc.com',
      '영화조아',
    ));
  });

  beforeEach(async () => {
    jest.restoreAllMocks();
    await ratingRepository.clear();
    await favoriteRepository.clear();
  });

  afterAll(async () => {
    await app.close();
  });

  it('이미 즐겨찾기한 영화를 기록하면 FAVORITE409_1로 실패하고 평점도 남지 않는다', async () => {
    // given: 이 영화를 이미 즐겨찾기해 둔 상황
    await favoriteRepository.save(
      favoriteRepository.create({ member, movieId: 238 }),
    );
    const ratingCountBefore = await ratingRepository.count();

    // when
    const response = await request(app.getHttpServer())
      .post('/movie-records')
      .set('Authorization', authorization)
      .send({ movieId: 238, score: 5, addToFavorites: true })
      .expect(409);

    // then: "예외가 났다"에서 멈추지 않고 "데이터가 남지 않았다"까지 확인합니다
    expect(response.body.code).toBe('FAVORITE409_1');
    expect(await ratingRepository.count()).toBe(ratingCountBefore);
  });

  it('평점을 저장한 뒤 즐겨찾기 저장이 DB에서 실패하면 먼저 저장한 평점까지 롤백된다', async () => {
    // given: 이미 즐겨찾기해 둔 영화인데, 서비스의 사전 중복 검사는 통과했다고 칩니다.
    // 동시 요청으로 사전 검사와 저장 사이에 다른 요청이 끼어든 상황을 재현하는 것입니다.
    // 그러면 평점은 실제로 INSERT되고, 그 다음 즐겨찾기 INSERT가 UNIQUE 제약에서 실패합니다.
    await favoriteRepository.save(
      favoriteRepository.create({ member, movieId: 238 }),
    );
    const ratingCountBefore = await ratingRepository.count();

    const originalExists = Repository.prototype.exists;
    jest
      .spyOn(Repository.prototype, 'exists')
      .mockImplementation(function (
        this: Repository<ObjectLiteral>,
        options?: FindOneOptions<ObjectLiteral>,
      ) {
        if (this.metadata.target === Favorite) {
          return Promise.resolve(false);
        }
        return originalExists.call(this, options);
      });

    // when
    const response = await request(app.getHttpServer())
      .post('/movie-records')
      .set('Authorization', authorization)
      .send({ movieId: 238, score: 5, addToFavorites: true });

    // then: 요청은 실패하고, 트랜잭션 안에서 먼저 저장했던 평점도 남지 않습니다
    expect(response.status).not.toBe(201);
    expect(response.body.isSuccess).toBe(false);
    expect(await ratingRepository.count()).toBe(ratingCountBefore);
  });

  it('addToFavorites가 true면 평점과 즐겨찾기를 함께 저장한다', async () => {
    const response = await request(app.getHttpServer())
      .post('/movie-records')
      .set('Authorization', authorization)
      .send({ movieId: 238, score: 5, addToFavorites: true })
      .expect(201);

    expect(response.body.result.rating.movieId).toBe(238);
    expect(response.body.result.favorite.movieId).toBe(238);
    expect(await ratingRepository.count()).toBe(1);
    expect(await favoriteRepository.count()).toBe(1);
  });
});
