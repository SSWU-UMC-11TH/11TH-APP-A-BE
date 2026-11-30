// src/dto/member-response.dto.ts
import { Member } from '../entity/member.entity';

// 엔티티를 그대로 돌려주면 password까지 나가버리므로 DTO로 옮겨 담습니다.
export class MemberResponseDto {
  memberId: number;
  email: string;
  nickname: string;

  static from(member: Member): MemberResponseDto {
    return {
      memberId: member.memberId,
      email: member.email,
      nickname: member.nickname,
    };
  }
}
