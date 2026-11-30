// src/controller/member.controller.ts
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LoginMember } from '../decorator/login-member.decorator';
import { CreateMemberDto } from '../dto/create-member.dto';
import { MemberUpdateRequestDto } from '../dto/member-update-request.dto';
import { AuthGuard } from '../guard/auth.guard';
import { MemberService } from '../service/member.service';
import {
  ApiAuthRequired,
  ApiFailureResponse,
  ApiSuccessResponse,
  ApiValidationFailure,
} from '../swagger/api-docs.decorator';

const MEMBER_INFO_EXAMPLE = {
  email: 'challenger@umc.com',
  nickname: '영화조아',
  createdAt: '2026-09-02T21:14:03.000Z',
};

const MEMBER_NOT_FOUND = {
  code: 'MEMBER404_1',
  message: '해당 회원을 찾을 수 없습니다.',
};

@ApiTags('회원')
@Controller('members')
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @ApiOperation({
    summary: '닉네임 중복 확인',
    description:
      '공개 API입니다. 사용할 수 있으면 available이 true입니다. (5주차 API라 공통 응답 형식으로 감싸지 않습니다)',
  })
  @ApiOkResponse({ schema: { example: { available: true } } })
  @Get('nickname/:nickname')
  checkNickname(@Param('nickname') nickname: string) {
    return this.memberService.checkNickname(nickname);
  }

  @ApiOperation({
    summary: '이메일 중복 확인',
    description:
      '공개 API입니다. 사용할 수 있으면 available이 true입니다. (5주차 API라 공통 응답 형식으로 감싸지 않습니다)',
  })
  @ApiOkResponse({ schema: { example: { available: false } } })
  @Get('email/:email')
  checkEmail(@Param('email') email: string) {
    return this.memberService.checkEmail(email);
  }

  @ApiOperation({
    summary: '회원가입',
    description:
      '이메일, 비밀번호, 닉네임으로 회원을 등록합니다. 토큰이 없어도 호출할 수 있는 공개 API입니다. 응답에 비밀번호는 포함되지 않습니다.',
  })
  @ApiSuccessResponse(201, '회원가입에 성공했습니다.', {
    memberId: 1,
    email: 'challenger@umc.com',
    nickname: '영화조아',
  })
  @ApiValidationFailure(
    '비밀번호는 대문자/소문자/숫자/특수문자를 포함한 8자 이상이어야 합니다.',
  )
  @ApiFailureResponse(409, '이메일 또는 닉네임이 이미 사용 중', [
    { code: 'MEMBER4091', message: '이미 사용 중인 이메일입니다.' },
    { code: 'MEMBER4092', message: '이미 사용 중인 닉네임입니다.' },
    { code: 'COMMON4091', message: '이미 존재하는 데이터입니다.' },
  ])
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async signUp(@Body() dto: CreateMemberDto) {
    const result = await this.memberService.signUp(dto);
    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '회원가입에 성공했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '내 정보 조회',
    description: '토큰의 주인인 회원의 이메일, 닉네임, 가입일을 조회합니다.',
  })
  @ApiAuthRequired()
  @ApiSuccessResponse(200, '회원 정보를 조회했습니다.', MEMBER_INFO_EXAMPLE)
  @ApiFailureResponse(404, '토큰의 회원이 존재하지 않음', [MEMBER_NOT_FOUND])
  @Get('me')
  @UseGuards(AuthGuard) // 이 줄이 없으면 토큰 없이도 호출됩니다
  async getMyInfo(@LoginMember() memberId: number) {
    const result = await this.memberService.getMyInfo(memberId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 조회했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '내 정보 수정',
    description:
      '토큰의 주인인 회원의 닉네임을 바꿉니다. 지금 쓰고 있는 내 닉네임은 중복으로 보지 않습니다.',
  })
  @ApiAuthRequired()
  @ApiSuccessResponse(200, '회원 정보를 수정했습니다.', MEMBER_INFO_EXAMPLE)
  @ApiValidationFailure('닉네임은 2자 이상 12자 이하여야 합니다.')
  @ApiFailureResponse(404, '토큰의 회원이 존재하지 않음', [MEMBER_NOT_FOUND])
  @ApiFailureResponse(409, '다른 회원이 쓰고 있는 닉네임', [
    { code: 'MEMBER409_1', message: '이미 사용 중인 닉네임입니다.' },
  ])
  @Patch('me')
  @UseGuards(AuthGuard)
  async updateMyInfo(
    @LoginMember() memberId: number,
    @Body() dto: MemberUpdateRequestDto,
  ) {
    const result = await this.memberService.updateMyInfo(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 수정했습니다.',
      result,
    };
  }
}
