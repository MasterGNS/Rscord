import { IsUUID, IsEnum, IsObject, IsOptional } from 'class-validator';
import { GuildRole, type Permissions } from 'src/common/constants';

export class UpdateMemberPermissionsDto {
  @IsUUID()
  userId: string;

  @IsEnum(GuildRole)
  role: GuildRole;

  @IsOptional()
  @IsObject()
  permissions?: Permissions;
}
