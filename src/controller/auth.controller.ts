// src/controller/auth.controller.ts
import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from '../service/auth.service';
import { LoginRequestDto } from '../dto/login-request.dto';
import {
  ApiFailureResponse,
  ApiSuccessResponse,
  ApiValidationFailure,
} from '../swagger/api-docs.decorator';

@ApiTags('인증')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({
    summary: '이메일 로그인',
    description:
      '이메일과 비밀번호로 로그인하고 Access Token을 발급받습니다. 발급받은 토큰은 위쪽 Authorize 버튼에 넣어두면 인증이 필요한 API에 자동으로 실립니다.',
  })
  @ApiSuccessResponse(200, '로그인에 성공했습니다.', {
    nickname: '영화조아',
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @ApiValidationFailure('이메일 형식이 올바르지 않습니다.')
  @ApiFailureResponse(401, '이메일이 없거나 비밀번호가 틀림 (구분하지 않음)', [
    {
      code: 'AUTH401_1',
      message: '이메일 또는 비밀번호가 올바르지 않습니다.',
    },
  ])
  @Post('login')
  @HttpCode(HttpStatus.OK) // NestJS의 @Post 기본 응답은 201이라 200으로 바꿔줍니다
  async login(@Body() dto: LoginRequestDto) {
    const result = await this.authService.login(dto);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '로그인에 성공했습니다.',
      result,
    };
  }
}
