import { IsString, IsOptional, IsObject } from 'class-validator';
import { Permissions } from 'src/common/constants';

export class CreateRoleDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsObject()
  permissions?: Partial<Permissions> | null;
}
