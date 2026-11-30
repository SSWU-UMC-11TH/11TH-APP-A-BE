// src/main.ts
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './filter/http-exception.filter';
import { QueryFailedFilter } from './filter/query-failed.filter';
import { BEARER_AUTH } from './swagger/api-docs.decorator';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 문서의 표지에 해당하는 정보입니다.
  const config = new DocumentBuilder()
    .setTitle('영화 평점 서비스 API')
    .setDescription(
      'UMC 11기 백엔드 워크북에서 만든 회원/평점/즐겨찾기 API 문서입니다.',
    )
    .setVersion('v1')
    // 자물쇠 버튼(Authorize)에 쓸 인증 방식을 등록합니다.
    // 실제로 어떤 API에 필요한지는 각 컨트롤러에서 @ApiAuthRequired()로 지정합니다.
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      BEARER_AUTH,
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger-ui', app, document); // http://localhost:3000/swagger-ui

  app.enableCors({
    origin: 'http://localhost:5173', // 이 출처에서 오는 요청만 허용
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  });

  // whitelist: DTO에 없는 값 제거, forbidNonWhitelisted: 그런 값이 오면 400으로 막기
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter(), new QueryFailedFilter());

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
