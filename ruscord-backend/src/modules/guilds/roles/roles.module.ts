import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { GuildRoleEntity } from 'src/entities/guildRole.entity';
import { GuildMember } from 'src/entities/guildMember.entity';
import { GuildPermissionGuard } from 'src/common/guards/guild-permission.guard';

@Module({
  imports: [TypeOrmModule.forFeature([GuildRoleEntity, GuildMember])],
  controllers: [RolesController],
  providers: [RolesService, GuildPermissionGuard],
  exports: [RolesService],
})
export class RolesModule {}
