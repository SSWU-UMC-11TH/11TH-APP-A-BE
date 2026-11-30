// src/controller/movie-record.controller.ts
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LoginMember } from '../decorator/login-member.decorator';
import { CreateMovieRecordDto } from '../dto/create-movie-record.dto';
import { AuthGuard } from '../guard/auth.guard';
import { MovieRecordService } from '../service/movie-record.service';
import {
  ApiAuthRequired,
  ApiFailureResponse,
  ApiSuccessResponse,
  ApiValidationFailure,
} from '../swagger/api-docs.decorator';

@ApiTags('영화 기록')
@ApiAuthRequired()
@Controller('movie-records')
@UseGuards(AuthGuard)
export class MovieRecordController {
  constructor(private readonly movieRecordService: MovieRecordService) {}

  @ApiOperation({
    summary: '영화 기록 저장',
    description:
      '평점을 남기고, addToFavorites가 true면 즐겨찾기도 함께 저장합니다. 두 저장은 하나의 트랜잭션이라 하나라도 실패하면 둘 다 저장되지 않습니다.',
  })
  @ApiSuccessResponse(201, '영화 기록을 저장했습니다.', {
    rating: {
      ratingId: 3,
      movieId: 238,
      score: 5,
      comment: '다시 보고 싶은 영화입니다.',
      createdAt: '2026-09-06T21:10:00.000Z',
      updatedAt: '2026-09-06T21:10:00.000Z',
    },
    favorite: {
      favoriteId: 2,
      movieId: 238,
      createdAt: '2026-09-06T21:10:00.000Z',
    },
  })
  @ApiValidationFailure('즐겨찾기 추가 여부는 true 또는 false여야 합니다.')
  @ApiFailureResponse(409, '이미 평점을 남겼거나 즐겨찾기한 영화', [
    { code: 'RATING409_1', message: '이미 이 영화에 평점을 남기셨습니다.' },
    { code: 'FAVORITE409_1', message: '이미 이 영화를 즐겨찾기하셨습니다.' },
    { code: 'COMMON4091', message: '이미 존재하는 데이터입니다.' },
  ])
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @LoginMember() memberId: number,
    @Body() dto: CreateMovieRecordDto,
  ) {
    const result = await this.movieRecordService.create(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '영화 기록을 저장했습니다.',
      result,
    };
  }
}
