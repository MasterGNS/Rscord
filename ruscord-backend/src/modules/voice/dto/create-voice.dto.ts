import { IsUUID, IsOptional, IsBoolean, IsObject } from 'class-validator';

export class CreateVoiceDto {
  @IsUUID()
  channelId: string;

  @IsOptional()
  @IsObject()
  serverData?: Record<string, any> | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
