import { IsUUID, IsEnum, IsOptional, IsObject } from 'class-validator';
import { GuildRole } from 'src/common/constants';

export class CreateMemberDto {
  @IsUUID()
  guildId: string;

  @IsUUID()
  userId: string;

  @IsOptional()
  @IsEnum(GuildRole)
  role?: GuildRole;

  @IsOptional()
  @IsObject()
  permissions?: Record<string, any> | null;

  @IsOptional()
  @IsUUID()
  customRoleId?: string;
}
