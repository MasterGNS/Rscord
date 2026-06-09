import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { VoiceService } from './voice.service';
import { CreateVoiceDto } from './dto/create-voice.dto';
import { UpdateVoiceDto } from './dto/update-voice.dto';
import { JwtAuthGuard } from 'src/common/guards/jwtAuthGuard.guard';

@Controller('voice')
export class VoiceController {
  constructor(private readonly voiceService: VoiceService) {}

  @Post()
  create(@Body() createVoiceDto: CreateVoiceDto) {
    return this.voiceService.create(createVoiceDto);
  }

  @Get()
  findAll() {
    return this.voiceService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.voiceService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateVoiceDto: UpdateVoiceDto,
  ) {
    return this.voiceService.update(id, updateVoiceDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.voiceService.remove(id);
  }

  @Post('rooms/:voiceRoomId/join')
  @UseGuards(JwtAuthGuard)
  async joinRoom(
    @Param('voiceRoomId', ParseUUIDPipe) voiceRoomId: string,
    @Request() req: any,
  ) {
    const userId = req.user.sub || req.user.id;
    return this.voiceService.addParticipant(voiceRoomId, userId);
  }

  @Post('rooms/:voiceRoomId/leave')
  @UseGuards(JwtAuthGuard)
  async leaveRoom(
    @Param('voiceRoomId', ParseUUIDPipe) voiceRoomId: string,
    @Request() req: any,
  ) {
    const userId = req.user.sub || req.user.id;
    return this.voiceService.removeParticipant(voiceRoomId, userId);
  }

  @Get('rooms/:voiceRoomId/participants')
  async getParticipants(
    @Param('voiceRoomId', ParseUUIDPipe) voiceRoomId: string,
  ) {
    return this.voiceService.getParticipants(voiceRoomId);
  }

  @Post('channels/:channelId/rooms')
  async createOrGetRoom(@Param('channelId', ParseUUIDPipe) channelId: string) {
    return this.voiceService.createOrGetRoom(channelId);
  }

  @Get('channels/:channelId/rooms')
  async getRoomForChannel(
    @Param('channelId', ParseUUIDPipe) channelId: string,
  ) {
    return this.voiceService.getRoomForChannel(channelId);
  }
}
