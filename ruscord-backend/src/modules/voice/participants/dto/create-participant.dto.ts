import { IsUUID, IsOptional, IsBoolean } from 'class-validator';

export class CreateParticipantDto {
  @IsUUID()
  voiceRoomId: string;

  @IsUUID()
  userId: string;

  @IsOptional()
  @IsBoolean()
  muted?: boolean;

  @IsOptional()
  @IsBoolean()
  isSpeaking?: boolean;
}
