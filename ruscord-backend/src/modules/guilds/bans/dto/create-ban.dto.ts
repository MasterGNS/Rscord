import { IsUUID, IsOptional, IsString, IsDateString } from 'class-validator';

export class CreateBanDto {
  @IsUUID()
  userId: string;

  @IsOptional()
  @IsUUID()
  guildId?: string | null;

  @IsOptional()
  @IsString()
  reason?: string | null;

  @IsOptional()
  @IsDateString()
  expiresAt?: string | null;
}
