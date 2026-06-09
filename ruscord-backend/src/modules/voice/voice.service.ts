import {
  Injectable,
  NotFoundException,
  Logger,
  OnModuleDestroy,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { VoiceRoom } from 'src/entities/voiceRoom.entity';
import { VoiceParticipant } from 'src/entities/voiceParticipant.entity';
import { CreateVoiceDto } from './dto/create-voice.dto';
import { UpdateVoiceDto } from './dto/update-voice.dto';
import { Repository } from 'typeorm';

const mediasoup: any = require('mediasoup');

@Injectable()
export class VoiceService implements OnModuleDestroy {
  private readonly logger = new Logger(VoiceService.name);

  private worker: any = null;
  private routers: Map<string, any> = new Map();
  private transports: Map<string, any> = new Map();
  private producers: Map<string, any> = new Map();
  private consumers: Map<string, any> = new Map();

  constructor(
    @InjectRepository(VoiceRoom)
    private readonly voiceRepo: Repository<VoiceRoom>,
    @InjectRepository(VoiceParticipant)
    private readonly participantRepo: Repository<VoiceParticipant>,
  ) {}

  async onModuleDestroy() {
    if (this.worker) {
      try {
        await this.worker.close();
      } catch (err: any) {
        this.logger.warn(
          'Error closing mediasoup worker: ' + (err?.message ?? err),
        );
      }
    }
  }

  // CRUD
  async create(createVoiceDto: CreateVoiceDto): Promise<VoiceRoom> {
    const v = this.voiceRepo.create(createVoiceDto as any);
    const saved = (await this.voiceRepo.save(v as any)) as unknown;
    return Array.isArray(saved)
      ? (saved[0] as VoiceRoom)
      : (saved as VoiceRoom);
  }

  async findAll(): Promise<VoiceRoom[]> {
    return this.voiceRepo.find();
  }

  async findOne(id: string): Promise<VoiceRoom> {
    const r = await this.voiceRepo.findOne({ where: { id } });
    if (!r) throw new NotFoundException(`VoiceRoom ${id} not found`);
    return r;
  }

  async update(id: string, updateVoiceDto: UpdateVoiceDto): Promise<VoiceRoom> {
    await this.voiceRepo.update(id, updateVoiceDto as any);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const res = await this.voiceRepo.delete(id);
    if (res.affected === 0)
      throw new NotFoundException(`VoiceRoom ${id} not found`);
    return { deleted: true };
  }

  // mediasoup helpers
  private async ensureWorker() {
    if (this.worker) return this.worker;
    const rtcMinPort = parseInt(process.env.MEDIASOUP_MIN_PORT || '40000', 10);
    const rtcMaxPort = parseInt(process.env.MEDIASOUP_MAX_PORT || '49999', 10);
    this.worker = await mediasoup.createWorker({
      logLevel: process.env.MEDIASOUP_LOG_LEVEL || 'warn',
      rtcMinPort,
      rtcMaxPort,
    });
    this.worker.on('died', () => {
      this.logger.error('mediasoup worker died, exiting process');
      process.exit(1);
    });
    return this.worker;
  }

  private async ensureRouter(roomId: string) {
    if (this.routers.has(roomId)) return this.routers.get(roomId);
    const worker = await this.ensureWorker();
    const mediaCodecs = [
      { kind: 'audio', mimeType: 'audio/opus', clockRate: 48000, channels: 2 },
    ];
    const router = await worker.createRouter({ mediaCodecs });
    this.routers.set(roomId, router);

    try {
      const vr = await this.voiceRepo.findOne({ where: { id: roomId } });
      if (vr) {
        const sd = vr.serverData || {};
        sd.routerId = router.id;
        vr.serverData = sd;
        await this.voiceRepo.save(vr as any);
      }
    } catch (err: any) {
      this.logger.warn('Error turning router: ' + (err?.message ?? err));
    }
  }

  async createWebRtcTransport(roomId: string, peerId: string) {
    const router = await this.ensureRouter(roomId);
    const webRtcTransportOptions = {
      listenIps: [
        {
          ip: '0.0.0.0',
          announcedIp: process.env.MEDIASOUP_ANNOUNCED_IP || null,
        },
      ],
      enableUdp: true,
      enableTcp: true,
      preferUdp: true,
      initialAvailableOutgoingBitrate: 1000000,
    } as const;

    const transport = await router.createWebRtcTransport(
      webRtcTransportOptions as any,
    );
    this.transports.set(transport.id, transport);

    try {
      const vr = await this.voiceRepo.findOne({ where: { id: roomId } });
      if (vr) {
        const sd = vr.serverData || {};
        sd.transportIds = sd.transportIds || {};
        sd.transportIds[peerId] = transport.id;
        vr.serverData = sd;
        await this.voiceRepo.save(vr as any);
      }
    } catch (err: any) {
      this.logger.warn(
        'Failed to persist transportId: ' + (err?.message ?? err),
      );
    }

    return {
      id: transport.id,
      iceParameters: transport.iceParameters,
      iceCandidates: transport.iceCandidates,
      dtlsParameters: transport.dtlsParameters,
    };
  }

  async connectTransport(transportId: string, dtlsParameters: any) {
    const transport = this.transports.get(transportId);
    if (!transport) throw new Error('Transport not found');
    await transport.connect({ dtlsParameters });
    return true;
  }

  async produce(
    roomId: string,
    transportId: string,
    kind: 'audio' | 'video',
    rtpParameters: any,
    appData?: Record<string, any>,
  ) {
    const transport = this.transports.get(transportId);
    if (!transport) throw new Error('Transport not found');
    const producer = await transport.produce({ kind, rtpParameters, appData });
    this.producers.set(producer.id, producer);

    try {
      const vr = await this.voiceRepo.findOne({ where: { id: roomId } });
      if (vr) {
        const sd = vr.serverData || {};
        sd.mediasoupInfo = sd.mediasoupInfo || {};
        sd.mediasoupInfo.producers = sd.mediasoupInfo.producers || {};
        sd.mediasoupInfo.producers[producer.id] = {
          transportId,
          kind,
          appData,
        };
        vr.serverData = sd;
        await this.voiceRepo.save(vr as any);
      }
    } catch (err: any) {
      this.logger.warn(
        'Failed to persist producer info: ' + (err?.message ?? err),
      );
    }

    return producer.id;
  }

  async createConsumer(
    roomId: string,
    consumerTransportId: string,
    producerId: string,
    rtpCapabilities: any,
  ) {
    const router = await this.ensureRouter(roomId);
    if (!router.canConsume(producerId, rtpCapabilities))
      throw new Error('Cannot consume');
    const transport = this.transports.get(consumerTransportId);
    if (!transport) throw new Error('Consumer transport not found');
    const consumer = await transport.consume({
      producerId,
      rtpCapabilities,
      paused: false,
    });
    this.consumers.set(consumer.id, consumer);
    return {
      id: consumer.id,
      producerId: consumer.producerId,
      kind: consumer.kind,
      rtpParameters: consumer.rtpParameters,
    };
  }

  async closeTransport(transportId: string) {
    const transport = this.transports.get(transportId);
    if (!transport) return false;
    try {
      await transport.close();
    } catch (err: any) {
      this.logger.warn('Error closing transport: ' + (err?.message ?? err));
    }
    this.transports.delete(transportId);
    return true;
  }

  // Voice participant management
  async createOrGetRoom(channelId: string): Promise<VoiceRoom> {
    let room = await this.voiceRepo.findOne({ where: { channelId } });
    if (!room) {
      room = this.voiceRepo.create({
        channelId,
        isActive: true,
      });
      room = (await this.voiceRepo.save(room as any)) as unknown as VoiceRoom;
    }
    return room;
  }

  async getRoomForChannel(channelId: string): Promise<VoiceRoom | null> {
    return this.voiceRepo.findOne({ where: { channelId } });
  }

  async addParticipant(
    voiceRoomId: string,
    userId: string,
  ): Promise<VoiceParticipant> {
    const room = await this.voiceRepo.findOne({
      where: { id: voiceRoomId },
      relations: ['participants'],
    });
    if (!room) {
      throw new NotFoundException(`VoiceRoom ${voiceRoomId} not found`);
    }

    // Check if participant already exists
    let participant = await this.participantRepo.findOne({
      where: { voiceRoomId, userId },
    });

    if (!participant) {
      participant = this.participantRepo.create({
        voiceRoomId,
        userId,
        isSpeaking: false,
        isAudioEnabled: true,
        isVideoEnabled: false,
      });
      participant = await this.participantRepo.save(participant);
    }

    return participant;
  }

  async removeParticipant(
    voiceRoomId: string,
    userId: string,
  ): Promise<{ deleted: boolean }> {
    const result = await this.participantRepo.delete({
      voiceRoomId,
      userId,
    });
    return { deleted: (result.affected ?? 0) > 0 };
  }

  async getParticipants(voiceRoomId: string): Promise<VoiceParticipant[]> {
    return this.participantRepo.find({
      where: { voiceRoomId },
      relations: ['user'],
      order: { joinedAt: 'ASC' },
    });
  }

  async updateParticipantSpeakingStatus(
    voiceRoomId: string,
    userId: string,
    isSpeaking: boolean,
  ): Promise<VoiceParticipant | null> {
    const participant = await this.participantRepo.findOne({
      where: { voiceRoomId, userId },
    });
    if (participant) {
      participant.isSpeaking = isSpeaking;
      return this.participantRepo.save(participant);
    }
    return null;
  }
}
