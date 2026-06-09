import { IsUUID } from 'class-validator';

export class CreateMemberDto {
  @IsUUID()
  channelId: string;

  @IsUUID()
  userId: string;
}
