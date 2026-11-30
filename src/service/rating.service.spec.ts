// src/service/rating.service.spec.ts
import { HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Member } from '../entity/member.entity';
import { Rating } from '../entity/rating.entity';
import { ApiException } from '../exception/api.exception';
import { RatingService } from './rating.service';

describe('RatingService', () => {
  let ratingService: RatingService;

  const ratingRepository = {
    exists: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };
  const memberRepository = {
    findOneBy: jest.fn(),
  };

  const me = { memberId: 1, nickname: '영화조아' } as Member;
  const other = { memberId: 2, nickname: '다른사람' } as Member;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RatingService,
        { provide: getRepositoryToken(Rating), useValue: ratingRepository },
        { provide: getRepositoryToken(Member), useValue: memberRepository },
      ],
    }).compile();

    ratingService = module.get<RatingService>(RatingService);
  });

  it('같은 영화에 평점을 중복 등록하면 409 RATING409_1 예외를 던지고 저장하지 않는다', async () => {
    // given: 내가 이미 이 영화에 평점을 남긴 상황
    memberRepository.findOneBy.mockResolvedValue(me);
    ratingRepository.exists.mockResolvedValue(true);

    // when & then
    const result = ratingService.create(1, { movieId: 550, score: 5 });
    await expect(result).rejects.toThrow(ApiException);
    await expect(result).rejects.toMatchObject({
      code: 'RATING409_1',
      status: HttpStatus.CONFLICT,
    });
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });

  it('남의 평점을 수정하면 403 RATING403_1 예외를 던지고 수정하지 않는다', async () => {
    // given: 평점은 존재하지만 작성자가 다른 회원인 상황
    ratingRepository.findOne.mockResolvedValue({
      ratingId: 10,
      member: other,
      movieId: 550,
      score: 3,
      comment: null,
    });

    // when & then: 1번 회원이 2번 회원의 평점을 고치려 하면 막힌다
    const result = ratingService.update(1, 10, { score: 1 });
    await expect(result).rejects.toThrow(ApiException);
    await expect(result).rejects.toMatchObject({
      code: 'RATING403_1',
      status: HttpStatus.FORBIDDEN,
    });
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });
});
