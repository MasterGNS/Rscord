import {
  IsOptional,
  IsUUID,
  IsEnum,
  IsString,
  IsBoolean,
  IsNotEmpty,
} from 'class-validator';
import { ChannelType } from 'src/common/constants';

export class CreateChannelDto {
  @IsOptional()
  @IsUUID()
  guildId?: string | null;

  @IsEnum(ChannelType)
  type: ChannelType;

  @IsOptional()
  @IsString()
  name?: string | null;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;

  @IsOptional()
  @IsUUID()
  createdById?: string | null;
}
