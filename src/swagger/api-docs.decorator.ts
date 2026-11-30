// src/swagger/api-docs.decorator.ts
import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';

// main.ts의 addBearerAuth에서 등록한 이름과 같아야 자물쇠가 연결됩니다
export const BEARER_AUTH = 'bearerAuth';

interface ErrorExample {
  code: string;
  message: string;
}

/**
 * 성공 응답 예시를 공통 응답 형식으로 감싸서 문서에 적습니다.
 * 컨트롤러가 돌려주는 객체의 모양은 실행 중에만 존재해서 Swagger가 스스로 알 수 없기 때문입니다.
 */
export const ApiSuccessResponse = (
  status: number,
  message: string,
  result: unknown,
) =>
  ApiResponse({
    status,
    description: message,
    schema: {
      example: { isSuccess: true, code: `COMMON${status}`, message, result },
    },
  });

/**
 * 실패 응답 예시를 적습니다.
 * 같은 상태 코드에 code가 여러 개면(예: 401의 AUTH401_2/3/4) 드롭다운으로 모두 보여줍니다.
 */
export const ApiFailureResponse = (
  status: number,
  description: string,
  errors: ErrorExample[],
) =>
  ApiResponse({
    status,
    description,
    content: {
      'application/json': {
        examples: Object.fromEntries(
          errors.map(({ code, message }) => [
            code,
            {
              summary: message,
              value: { isSuccess: false, code, message, result: null },
            },
          ]),
        ),
      },
    },
  });

/**
 * 토큰이 필요한 API에 붙입니다. 자물쇠 표시와 공통 401 응답을 한 번에 적습니다.
 */
export const ApiAuthRequired = () =>
  applyDecorators(
    ApiBearerAuth(BEARER_AUTH),
    ApiFailureResponse(401, '토큰이 없거나, 위조되었거나, 만료됨', [
      { code: 'AUTH401_2', message: '로그인이 필요한 요청입니다.' },
      { code: 'AUTH401_3', message: '유효하지 않은 토큰입니다.' },
      {
        code: 'AUTH401_4',
        message: '토큰이 만료되었습니다. 다시 로그인해주세요.',
      },
    ]),
  );

/**
 * 요청 DTO 검증에 실패했을 때의 400 응답입니다. message에는 첫 번째 위반 사유가 담깁니다.
 */
export const ApiValidationFailure = (example: string) =>
  ApiFailureResponse(400, '입력값 검증 실패', [
    { code: 'COMMON400', message: example },
  ]);
