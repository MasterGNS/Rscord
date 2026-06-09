import { SetMetadata } from '@nestjs/common';
import { Permissions } from 'src/common/constants';

export const GUILD_PERMISSION_KEY = 'guild_permission';
export const GuildPermission = (permission: keyof Permissions) =>
  SetMetadata(GUILD_PERMISSION_KEY, permission as string);
