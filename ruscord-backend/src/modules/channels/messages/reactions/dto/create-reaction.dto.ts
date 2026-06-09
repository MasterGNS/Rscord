import { IsUUID, IsString } from 'class-validator';

export class CreateReactionDto {
  @IsUUID()
  messageId: string;

  @IsUUID()
  userId: string;

  @IsString()
  emoji: string;
}
