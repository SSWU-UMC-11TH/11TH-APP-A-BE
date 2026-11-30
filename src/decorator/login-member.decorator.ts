// src/decorator/login-member.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthRequest } from '../guard/auth.guard';

/**
 * AuthGuard가 토큰을 검증하고 요청에 담아둔 memberId를 꺼내줍니다.
 * 컨트롤러는 "로그인한 회원의 id"라는 사실만 알면 되고 요청 객체를 직접 뒤질 필요가 없습니다.
 * AuthGuard가 붙은 메서드에서만 써야 값이 채워져 있습니다.
 */
export const LoginMember = createParamDecorator(
  (_data: unknown, context: ExecutionContext): number => {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    return request.memberId;
  },
);
