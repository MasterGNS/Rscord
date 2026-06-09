import {
  Controller,
  Post,
  Body,
  Req,
  Param,
  ParseUUIDPipe,
  Patch,
  Delete,
  Get,
  UseGuards,
} from '@nestjs/common';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { JwtAuthGuard } from 'src/common/guards/jwtAuthGuard.guard';
import { GuildPermission } from 'src/common/decorators/guild-permission.decorator';
import { GuildPermissionGuard } from 'src/common/guards/guild-permission.guard';

@Controller('guilds/:guildId/roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @UseGuards(JwtAuthGuard, GuildPermissionGuard)
  @GuildPermission('manageGuild')
  @Post()
  create(
    @Req() request,
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Body() dto: CreateRoleDto,
  ) {
    const uid = request.user?.sub;
    return this.rolesService.createRole(guildId, dto, uid);
  }

  @UseGuards(JwtAuthGuard, GuildPermissionGuard)
  @GuildPermission('manageGuild')
  @Patch(':roleId')
  update(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @Body() dto: UpdateRoleDto,
  ) {
    return this.rolesService.updateRole(roleId, dto);
  }

  @UseGuards(JwtAuthGuard, GuildPermissionGuard)
  @GuildPermission('manageGuild')
  @Delete(':roleId')
  remove(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Param('roleId', ParseUUIDPipe) roleId: string,
  ) {
    return this.rolesService.removeRole(roleId);
  }

  @UseGuards(JwtAuthGuard, GuildPermissionGuard)
  @GuildPermission('manageGuild')
  @Get()
  findAll(@Param('guildId', ParseUUIDPipe) guildId: string) {
    return this.rolesService.findAllByGuild(guildId);
  }
}
