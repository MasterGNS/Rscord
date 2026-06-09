import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  Req,
  Query,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { GuildsService } from './guilds.service';
import { CreateGuildDto } from './dto/create-guild.dto';
import { UpdateGuildDto } from './dto/update-guild.dto';
import { ChannelsService } from '../channels/channels.service';
import { MessagesService } from '../channels/messages/messages.service';
import { JwtAuthGuard } from 'src/common/guards/jwtAuthGuard.guard';

@Controller('guilds')
@UseGuards(JwtAuthGuard)
export class GuildsController {
  constructor(
    private readonly guildsService: GuildsService,
    private readonly channelsService: ChannelsService,
    private readonly messagesService: MessagesService,
  ) {}

  @Post()
  create(@Req() request, @Body() createGuildDto: CreateGuildDto) {
    const userId = request.user.id;
    return this.guildsService.create(createGuildDto, userId);
  }

  @Get()
  async findAll(@Req() request) {
    const userId = request.user.id;
    return this.guildsService.findUserGuilds(userId);
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string, @Req() request) {
    const userId = request.user.id;
    const isMember = await this.guildsService.checkMembership(userId, id);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this guild');
    }
    return this.guildsService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateGuildDto: UpdateGuildDto,
    @Req() request,
  ) {
    const userId = request.user.id;
    const isMember = await this.guildsService.checkMembership(userId, id);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this guild');
    }
    return this.guildsService.update(id, updateGuildDto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string, @Req() request) {
    const userId = request.user.id;
    const isOwner = await this.guildsService.checkOwnership(userId, id);
    if (!isOwner) {
      throw new ForbiddenException('Only guild owner can delete');
    }
    return this.guildsService.remove(id);
  }

  @Post(':guildId/invite/:userId')
  async sendInvitation(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Req() request,
  ) {
    const senderId = request.user.id;
    return this.guildsService.sendGuildInvitation(guildId, userId, senderId);
  }

  @Post('invite/accept/:code')
  async acceptInvitation(@Param('code') code: string, @Req() request) {
    const userId = request.user.id;
    return this.guildsService.acceptGuildInvitation(code, userId);
  }

  // ========== CHANNELS ==========

  @Get(':guildId/channels')
  async getChannels(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Req() request,
  ) {
    const userId = request.user.id;
    const isMember = await this.guildsService.checkMembership(userId, guildId);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this guild');
    }
    return this.channelsService.findByGuild(guildId);
  }

  @Post(':guildId/channels')
  async createChannel(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Body() createChannelDto: any,
    @Req() request,
  ) {
    const userId = request.user.id;
    const isMember = await this.guildsService.checkMembership(userId, guildId);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this guild');
    }
    return this.channelsService.create({
      ...createChannelDto,
      guildId,
    });
  }

  @Patch(':guildId/channels/:channelId')
  updateChannel(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @Body() updateChannelDto: any,
  ) {
    return this.channelsService.update(channelId, updateChannelDto);
  }

  @Delete(':guildId/channels/:channelId')
  deleteChannel(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Param('channelId', ParseUUIDPipe) channelId: string,
  ) {
    return this.channelsService.remove(channelId);
  }

  @Get(':guildId/channels/search')
  searchChannels(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Query('q') query: string,
    @Query('limit') limit?: string,
  ) {
    if (!query || query.trim().length === 0) {
      return [];
    }
    const limitNum = limit ? parseInt(limit, 10) : 20;
    return this.channelsService.searchByGuild(guildId, query, limitNum);
  }

  // ========== MESSAGES ==========

  @Get(':guildId/channels/:channelId/messages')
  async getMessages(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @Query('limit') limit = 50,
    @Query('offset') offset = 0,
    @Req() request,
  ) {
    const userId = request.user.id;
    const isMember = await this.guildsService.checkMembership(userId, guildId);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this guild');
    }
    const messages = await this.messagesService.findAll();
    const filtered = messages.filter((m: any) => m.channelId === channelId);
    const start = parseInt(offset as any) || 0;
    const take = parseInt(limit as any) || 50;
    return filtered.slice(start, start + take);
  }

  @Post(':guildId/channels/:channelId/messages')
  async createMessage(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @Req() request,
    @Body() createMessageDto: any,
  ) {
    const userId = request.user.id;
    const isMember = await this.guildsService.checkMembership(userId, guildId);
    if (!isMember) {
      throw new ForbiddenException('You are not a member of this guild');
    }
    return this.messagesService.create({
      ...createMessageDto,
      channelId,
      authorId: userId,
    });
  }

  @Patch(':guildId/channels/:channelId/messages/:messageId')
  updateMessage(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @Body() updateMessageDto: any,
  ) {
    return this.messagesService.update(messageId, updateMessageDto);
  }

  @Delete(':guildId/channels/:channelId/messages/:messageId')
  deleteMessage(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @Param('messageId', ParseUUIDPipe) messageId: string,
  ) {
    return this.messagesService.remove(messageId);
  }

  // ========== MEMBERS & PERMISSIONS ==========

  @Get(':guildId/members')
  async getMembers(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Req() request,
  ) {
    const userId = request.user.id;
    return this.guildsService.getGuildMembers(guildId, userId);
  }

  @Patch(':guildId/members/:memberId/role')
  async updateMemberRole(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @Body() updateDto: any,
    @Req() request,
  ) {
    const userId = request.user.id;
    return this.guildsService.updateMemberRole(
      guildId,
      memberId,
      updateDto.role,
      updateDto.permissions,
      userId,
    );
  }

  @Delete(':guildId/members/:memberId')
  async removeMember(
    @Param('guildId', ParseUUIDPipe) guildId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @Req() request,
  ) {
    const userId = request.user.id;
    return this.guildsService.removeMember(guildId, memberId, userId);
  }
}
