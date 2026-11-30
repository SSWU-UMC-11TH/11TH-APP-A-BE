// src/controller/rating.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LoginMember } from '../decorator/login-member.decorator';
import { CreateRatingDto } from '../dto/create-rating.dto';
import { UpdateRatingDto } from '../dto/update-rating.dto';
import { AuthGuard } from '../guard/auth.guard';
import { RatingService } from '../service/rating.service';
import {
  ApiAuthRequired,
  ApiFailureResponse,
  ApiSuccessResponse,
  ApiValidationFailure,
} from '../swagger/api-docs.decorator';

const RATING_EXAMPLE = {
  ratingId: 1,
  movieId: 550,
  score: 5,
  comment: '최고의 영화!',
  createdAt: '2026-09-06T21:00:00.000Z',
  updatedAt: '2026-09-06T21:00:00.000Z',
};

const RATING_NOT_FOUND = {
  code: 'RATING404_1',
  message: '해당 평점을 찾을 수 없습니다.',
};

const RATING_FORBIDDEN = {
  code: 'RATING403_1',
  message: '본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
};

@ApiTags('평점')
@Controller()
export class RatingController {
  constructor(private readonly ratingService: RatingService) {}

  // 5주차에 만든 유저별 평점 조회입니다. 공개 API라 AuthGuard를 붙이지 않습니다.
  @ApiOperation({
    summary: '유저별 평점 조회',
    description:
      '특정 회원이 남긴 평점 목록을 최신순으로 조회합니다. 누구나 볼 수 있는 공개 API입니다. (5주차 API라 배열을 그대로 응답합니다)',
  })
  @ApiOkResponse({ schema: { example: [RATING_EXAMPLE] } })
  @ApiFailureResponse(404, '존재하지 않는 회원', [
    { code: 'MEMBER404_1', message: '해당 회원을 찾을 수 없습니다.' },
  ])
  @Get('members/:memberId/ratings')
  getMemberRatings(@Param('memberId', ParseIntPipe) memberId: number) {
    return this.ratingService.getRatingsByMember(memberId);
  }

  @ApiOperation({
    summary: '평점 등록',
    description:
      '토큰의 주인인 회원이 TMDB 영화에 평점을 남깁니다. 한 영화에는 한 번만 남길 수 있습니다.',
  })
  @ApiAuthRequired()
  @ApiSuccessResponse(201, '평점을 등록했습니다.', RATING_EXAMPLE)
  @ApiValidationFailure('별점은 5점 이하여야 합니다.')
  @ApiFailureResponse(409, '이미 이 영화에 평점을 남김', [
    { code: 'RATING409_1', message: '이미 이 영화에 평점을 남기셨습니다.' },
  ])
  @Post('ratings')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@LoginMember() memberId: number, @Body() dto: CreateRatingDto) {
    const result = await this.ratingService.create(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '평점을 등록했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '평점 수정',
    description:
      '내가 남긴 평점의 별점과 후기를 수정합니다. 후기를 보내지 않으면 기존 후기는 지워집니다.',
  })
  @ApiAuthRequired()
  @ApiSuccessResponse(200, '평점을 수정했습니다.', RATING_EXAMPLE)
  @ApiValidationFailure('별점은 1점 이상이어야 합니다.')
  @ApiFailureResponse(403, '다른 회원의 평점', [RATING_FORBIDDEN])
  @ApiFailureResponse(404, '존재하지 않는 평점', [RATING_NOT_FOUND])
  @Patch('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async update(
    @LoginMember() memberId: number,
    @Param('ratingId', ParseIntPipe) ratingId: number,
    @Body() dto: UpdateRatingDto,
  ) {
    const result = await this.ratingService.update(memberId, ratingId, dto);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점을 수정했습니다.',
      result,
    };
  }

  // 204는 본문을 보낼 수 없어 공통 응답 형식을 지키기 위해 200으로 응답합니다
  @ApiOperation({
    summary: '평점 삭제',
    description:
      '내가 남긴 평점을 삭제합니다. 공통 응답 형식을 지키기 위해 204 대신 200과 result: null로 응답합니다.',
  })
  @ApiAuthRequired()
  @ApiSuccessResponse(200, '평점을 삭제했습니다.', null)
  @ApiFailureResponse(403, '다른 회원의 평점', [RATING_FORBIDDEN])
  @ApiFailureResponse(404, '존재하지 않는 평점', [RATING_NOT_FOUND])
  @Delete('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async delete(
    @LoginMember() memberId: number,
    @Param('ratingId', ParseIntPipe) ratingId: number,
  ) {
    await this.ratingService.delete(memberId, ratingId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점을 삭제했습니다.',
      result: null,
    };
  }
}
