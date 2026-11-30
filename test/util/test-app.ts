// test/util/test-app.ts
import {
  INestApplication,
  Provider,
  Type,
  ValidationPipe,
} from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from '../../src/entity/favorite.entity';
import { Member } from '../../src/entity/member.entity';
import { Rating } from '../../src/entity/rating.entity';
import { HttpExceptionFilter } from '../../src/filter/http-exception.filter';
import { QueryFailedFilter } from '../../src/filter/query-failed.filter';

const ENTITIES = [Member, Rating, Favorite];

/**
 * 테스트에 필요한 컨트롤러/서비스만 올린 앱을 만듭니다.
 * DB는 개발용 MySQL 대신, 테스트가 돌 때만 메모리 위에 만들어졌다 사라지는 sql.js를 씁니다.
 */
export async function createTestApp(
  controllers: Type[],
  providers: Provider[],
): Promise<{ app: INestApplication; moduleFixture: TestingModule }> {
  const moduleFixture = await Test.createTestingModule({
    imports: [
      TypeOrmModule.forRoot({
        type: 'sqljs',
        autoSave: false,
        entities: ENTITIES,
        synchronize: true, // 엔티티를 보고 테이블을 만들어줍니다
      }),
      TypeOrmModule.forFeature(ENTITIES),
      JwtModule.register({
        global: true,
        secret: 'test-secret-for-e2e-only',
        signOptions: { expiresIn: 3600 },
      }),
    ],
    controllers,
    providers,
  }).compile();

  const app = moduleFixture.createNestApplication();

  // main.ts에 붙인 전역 설정은 테스트 앱에 자동으로 따라오지 않습니다.
  // 여기서 다시 붙여야 검증 실패 400과 우리 형식의 오류 응답이 똑같이 나옵니다.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter(), new QueryFailedFilter());
  await app.init();

  return { app, moduleFixture };
}

/**
 * 로그인 API를 거치지 않고 회원을 저장한 뒤 토큰을 직접 발급합니다.
 */
export async function createLoggedInMember(
  moduleFixture: TestingModule,
  email: string,
  nickname: string,
): Promise<{ member: Member; authorization: string }> {
  const memberRepository = moduleFixture.get<Repository<Member>>(
    getRepositoryToken(Member),
  );
  const member = await memberRepository.save(
    memberRepository.create({
      email,
      password: '$2b$10$abcdefghijklmnopqrstuv', // 로그인 API를 거치지 않으므로 아무 값이나 괜찮습니다
      nickname,
    }),
  );

  const token = moduleFixture
    .get(JwtService)
    .sign({ sub: String(member.memberId), email: member.email });

  return { member, authorization: `Bearer ${token}` };
}
