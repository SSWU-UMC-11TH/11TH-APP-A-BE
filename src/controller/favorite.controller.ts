// src/controller/favorite.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { LoginMember } from '../decorator/login-member.decorator';
import { CreateFavoriteDto } from '../dto/create-favorite.dto';
import { AuthGuard } from '../guard/auth.guard';
import { FavoriteService } from '../service/favorite.service';
import {
  ApiAuthRequired,
  ApiFailureResponse,
  ApiSuccessResponse,
  ApiValidationFailure,
} from '../swagger/api-docs.decorator';

const FAVORITE_EXAMPLE = {
  favoriteId: 1,
  movieId: 550,
  createdAt: '2026-09-13T21:00:00.000Z',
};

// 즐겨찾기는 전부 로그인한 회원의 데이터라 클래스 전체에 Guard를 붙입니다
@ApiTags('즐겨찾기')
@ApiAuthRequired() // 이 컨트롤러의 모든 API가 토큰을 요구합니다
@Controller('favorites')
@UseGuards(AuthGuard)
export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) {}

  @ApiOperation({
    summary: '즐겨찾기 등록',
    description:
      '토큰의 주인인 회원이 TMDB 영화 ID 하나를 즐겨찾기에 추가합니다.',
  })
  @ApiSuccessResponse(201, '즐겨찾기를 등록했습니다.', FAVORITE_EXAMPLE)
  @ApiValidationFailure('영화 ID는 양수여야 합니다.')
  @ApiFailureResponse(409, '이미 즐겨찾기한 영화', [
    { code: 'FAVORITE409_1', message: '이미 이 영화를 즐겨찾기하셨습니다.' },
  ])
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @LoginMember() memberId: number,
    @Body() dto: CreateFavoriteDto,
  ) {
    const result = await this.favoriteService.create(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '즐겨찾기를 등록했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '내 즐겨찾기 조회',
    description:
      '내가 즐겨찾기한 영화를 최신 등록순으로 조회합니다. 비어 있어도 오류가 아니라 빈 배열입니다.',
  })
  @ApiSuccessResponse(200, '내 즐겨찾기 목록을 조회했습니다.', [
    FAVORITE_EXAMPLE,
  ])
  @Get()
  @HttpCode(HttpStatus.OK)
  async getMyFavorites(@LoginMember() memberId: number) {
    const result = await this.favoriteService.getMyFavorites(memberId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '내 즐겨찾기 목록을 조회했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '즐겨찾기 여부 조회',
    description:
      '영화 상세 화면에서 즐겨찾기 버튼 상태를 정할 때 씁니다. 즐겨찾기하지 않았어도 404가 아니라 isFavorite: false입니다.',
  })
  @ApiSuccessResponse(200, '즐겨찾기 여부를 조회했습니다.', {
    isFavorite: true,
  })
  @Get(':movieId')
  @HttpCode(HttpStatus.OK)
  async getStatus(
    @LoginMember() memberId: number,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    const result = await this.favoriteService.getStatus(memberId, movieId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '즐겨찾기 여부를 조회했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '즐겨찾기 해제',
    description:
      '내 즐겨찾기에서 영화를 뺍니다. 공통 응답 형식을 지키기 위해 200과 result: null로 응답합니다.',
  })
  @ApiSuccessResponse(200, '즐겨찾기를 해제했습니다.', null)
  @ApiFailureResponse(404, '즐겨찾기하지 않은 영화', [
    { code: 'FAVORITE404_1', message: '즐겨찾기한 영화를 찾을 수 없습니다.' },
  ])
  @Delete(':movieId')
  @HttpCode(HttpStatus.OK)
  async delete(
    @LoginMember() memberId: number,
    @Param('movieId', ParseIntPipe) movieId: number,
  ) {
    await this.favoriteService.delete(memberId, movieId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '즐겨찾기를 해제했습니다.',
      result: null,
    };
  }
}
