import {
  IsString,
  IsOptional,
  IsUUID,
  IsBoolean,
  IsNotEmpty,
} from 'class-validator';

export class CreateGuildDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsUUID()
  ownerId?: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;

  @IsOptional()
  @IsString()
  inviteCode?: string;
}
