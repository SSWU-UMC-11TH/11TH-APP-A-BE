// src/filter/query-failed.filter.ts
import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Response } from 'express';
import { QueryFailedError } from 'typeorm';

/**
 * 서비스의 중복 체크를 통과해도, 동시에 들어온 요청은 DB의 UNIQUE 제약에서 막힐 수 있습니다.
 * 이때 TypeORM이 던지는 QueryFailedError를 다른 오류와 같은 응답 형식으로 바꿔 줍니다.
 */
@Catch(QueryFailedError)
export class QueryFailedFilter implements ExceptionFilter {
  catch(exception: QueryFailedError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const driverError = exception.driverError as { code?: string };

    if (driverError.code === 'ER_DUP_ENTRY') {
      response.status(409).json({
        isSuccess: false,
        code: 'COMMON4091',
        message: '이미 존재하는 데이터입니다.',
        result: null,
      });
      return;
    }

    response.status(500).json({
      isSuccess: false,
      code: 'COMMON500',
      message: '서버 내부 오류가 발생했습니다.',
      result: null,
    });
  }
}
