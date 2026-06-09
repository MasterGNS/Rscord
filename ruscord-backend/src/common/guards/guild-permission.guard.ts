import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GuildMember } from 'src/entities/guildMember.entity';
import { GuildRole as GuildRoleEnum } from 'src/common/constants';
import { GuildRoleEntity } from 'src/entities/guildRole.entity';
import { GUILD_PERMISSION_KEY } from '../decorators/guild-permission.decorator';

@Injectable()
export class GuildPermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectRepository(GuildMember)
    private membersRepo: Repository<GuildMember>,
    @InjectRepository(GuildRoleEntity)
    private rolesRepo: Repository<GuildRoleEntity>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const perm = this.reflector.getAllAndOverride<string>(
      GUILD_PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!perm) return true;

    const request = context.switchToHttp().getRequest();
    const userId = request.user?.sub;
    const guildId = request.params?.guildId ?? request.body?.guildId;

    if (!userId) throw new ForbiddenException('User not authenticated');
    if (!guildId) throw new ForbiddenException('Guild id not provided');

    const member = await this.membersRepo.findOne({
      where: { guildId, userId },
    });
    if (!member) throw new ForbiddenException('Not a guild member');

    // owner always allowed
    if (member.role === GuildRoleEnum.OWNER) return true;

    // custom role overrides
    if (member.customRoleId) {
      const role = await this.rolesRepo.findOne({
        where: { id: member.customRoleId },
      });
      if (
        role?.permissions &&
        Object.prototype.hasOwnProperty.call(role.permissions, perm)
      ) {
        const v = (role.permissions as any)[perm];
        if (v === true) return true;
        if (v === false) throw new ForbiddenException('Permission denied');
      }
    }

    // member explicit permissions
    if (
      member.permissions &&
      Object.prototype.hasOwnProperty.call(member.permissions, perm)
    ) {
      const v = (member.permissions as any)[perm];
      if (v === true) return true;
      if (v === false) throw new ForbiddenException('Permission denied');
    }

    // admins allowed for most ops except manageGuild
    if (member.role === GuildRoleEnum.ADMIN) {
      if (perm === 'manageGuild')
        throw new ForbiddenException('Permission denied');
      return true;
    }

    // default permission mapping
    const defaults: Record<string, boolean> = {
      manageGuild: false,
      manageChannels: true,
      kickMembers: false,
      banMembers: false,
      manageMessages: true,
    };

    const allowed = Object.prototype.hasOwnProperty.call(defaults, perm)
      ? defaults[perm]
      : true;
    if (!allowed) throw new ForbiddenException('Permission denied');
    return true;
  }
}
