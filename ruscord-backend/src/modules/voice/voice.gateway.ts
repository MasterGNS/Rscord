import { Logger } from '@nestjs/common';
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { VoiceService } from './voice.service';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';

@WebSocketGateway({ namespace: '/voice', cors: { origin: '*' } })
export class VoiceGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(VoiceGateway.name);

  constructor(
    private readonly voiceService: VoiceService,
    private readonly jwtService: JwtService,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  afterInit() {
    this.logger.log('VoiceGateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Voice client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Voice client disconnected: ${client.id}`);
  }

  /**
   * Helper method to extract user ID from JWT token in socket handshake
   */
  private extractUserIdFromToken(client: Socket): string | null {
    try {
      const token = client.handshake.auth.token;
      if (!token) return null;

      const decoded: any = this.jwtService.verify(token);
      return decoded.sub || decoded.id || null;
    } catch (err) {
      this.logger.warn(`Token verification failed: ${err?.message}`);
      return null;
    }
  }

  /**
   * Handle user joining voice room
   */
  @SubscribeMessage('voice:join')
  async handleVoiceJoin(
    @MessageBody() data: { voiceRoomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!data?.voiceRoomId) {
      return { status: 'error', message: 'voiceRoomId required' };
    }

    try {
      const userId = this.extractUserIdFromToken(client);
      if (!userId) {
        return { status: 'error', message: 'Unauthorized' };
      }

      // Add participant to voice room
      const participant = await this.voiceService.addParticipant(
        data.voiceRoomId,
        userId,
      );

      // Load user info
      const user = await this.userRepo.findOne({ where: { id: userId } });

      // Join socket to room
      const roomId = `voice:${data.voiceRoomId}`;
      client.join(roomId);

      // Prepare participant data with user info
      const participantData = {
        id: participant.id,
        userId: participant.userId,
        voiceRoomId: participant.voiceRoomId,
        username: user?.username || 'Unknown',
        isSpeaking: participant.isSpeaking,
        isAudioEnabled: participant.isAudioEnabled,
        isVideoEnabled: participant.isVideoEnabled,
        user: user ? { id: user.id, username: user.username } : null,
      };

      // Broadcast to everyone in the room that participant joined
      this.server.to(roomId).emit('participant:joined', participantData);

      // Send current participant list to the joining user
      const participants = await this.voiceService.getParticipants(
        data.voiceRoomId,
      );
      const enrichedParticipants = participants.map((p) => ({
        id: p.id,
        userId: p.userId,
        voiceRoomId: p.voiceRoomId,
        username: p.user?.username || 'Unknown',
        isSpeaking: p.isSpeaking,
        isAudioEnabled: p.isAudioEnabled,
        isVideoEnabled: p.isVideoEnabled,
        user: p.user ? { id: p.user.id, username: p.user.username } : null,
      }));

      return {
        status: 'ok',
        participant: participantData,
        participants: enrichedParticipants,
      };
    } catch (err: any) {
      this.logger.error(`voice:join error: ${err?.message}`, err?.stack);
      return {
        status: 'error',
        message: err?.message || 'voice:join failed',
      };
    }
  }

  /**
   * Handle user leaving voice room
   */
  @SubscribeMessage('voice:leave')
  async handleVoiceLeave(
    @MessageBody() data: { voiceRoomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!data?.voiceRoomId) {
      return { status: 'error', message: 'voiceRoomId required' };
    }

    try {
      const userId = this.extractUserIdFromToken(client);
      if (!userId) {
        return { status: 'error', message: 'Unauthorized' };
      }

      // Remove participant from voice room
      await this.voiceService.removeParticipant(data.voiceRoomId, userId);

      // Leave socket room
      const roomId = `voice:${data.voiceRoomId}`;
      client.leave(roomId);

      // Broadcast to everyone in the room that participant left
      this.server.to(roomId).emit('participant:left', { userId });

      // Broadcast that user stopped speaking
      this.server.to(roomId).emit('user:speaking', {
        userId,
        isSpeaking: false,
      });

      return { status: 'ok' };
    } catch (err: any) {
      this.logger.error(`voice:leave error: ${err?.message}`, err?.stack);
      return {
        status: 'error',
        message: err?.message || 'voice:leave failed',
      };
    }
  }

  @SubscribeMessage('createTransport')
  async handleCreateTransport(
    @MessageBody() data: { voiceRoomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!data?.voiceRoomId)
      return { status: 'error', message: 'voiceRoomId required' };
    try {
      const params = await this.voiceService.createWebRtcTransport(
        data.voiceRoomId,
        client.id,
      );
      client.join(`voice:${data.voiceRoomId}`);
      return { status: 'ok', transport: params };
    } catch (err: any) {
      this.logger.error('createTransport error', err?.stack || err);
      return {
        status: 'error',
        message: err?.message || 'createTransport failed',
      };
    }
  }

  @SubscribeMessage('connectTransport')
  async handleConnectTransport(
    @MessageBody() data: { transportId: string; dtlsParameters: any },
    @ConnectedSocket() client: Socket,
  ) {
    if (!data?.transportId || !data?.dtlsParameters)
      return {
        status: 'error',
        message: 'transportId/dtlsParameters required',
      };
    try {
      await this.voiceService.connectTransport(
        data.transportId,
        data.dtlsParameters,
      );
      return { status: 'ok' };
    } catch (err: any) {
      this.logger.error('connectTransport error', err?.stack || err);
      return {
        status: 'error',
        message: err?.message || 'connectTransport failed',
      };
    }
  }

  @SubscribeMessage('produce')
  async handleProduce(
    @MessageBody()
    data: {
      voiceRoomId: string;
      transportId: string;
      kind?: 'audio' | 'video';
      rtpParameters: any;
      appData?: any;
    },
    @ConnectedSocket() client: Socket,
  ) {
    if (!data?.voiceRoomId || !data?.transportId || !data?.rtpParameters)
      return { status: 'error', message: 'invalid payload' };
    try {
      const producerId = await this.voiceService.produce(
        data.voiceRoomId,
        data.transportId,
        data.kind || 'audio',
        data.rtpParameters,
        { socketId: client.id, ...(data.appData || {}) },
      );
      const room = `voice:${data.voiceRoomId}`;

      this.server
        .to(room)
        .emit('newProducer', { producerId, socketId: client.id });

      // Broadcast speaking status when audio producer is created
      if (data.kind === 'audio' || !data.kind) {
        const userId = this.extractUserIdFromToken(client);
        if (userId) {
          this.server.to(room).emit('user:speaking', {
            userId,
            isSpeaking: true,
          });
        }
      }

      return { status: 'ok', producerId };
    } catch (err: any) {
      this.logger.error('produce error', err?.stack || err);
      return { status: 'error', message: err?.message || 'produce failed' };
    }
  }

  @SubscribeMessage('consume')
  async handleConsume(
    @MessageBody()
    data: {
      voiceRoomId: string;
      consumerTransportId: string;
      producerId: string;
      rtpCapabilities: any;
    },
    @ConnectedSocket() client: Socket,
  ) {
    if (
      !data?.voiceRoomId ||
      !data?.consumerTransportId ||
      !data?.producerId ||
      !data?.rtpCapabilities
    )
      return { status: 'error', message: 'invalid payload' };
    try {
      const consumerInfo = await this.voiceService.createConsumer(
        data.voiceRoomId,
        data.consumerTransportId,
        data.producerId,
        data.rtpCapabilities,
      );
      return { status: 'ok', consumer: consumerInfo };
    } catch (err: any) {
      this.logger.error('consume error', err?.stack || err);
      return { status: 'error', message: err?.message || 'consume failed' };
    }
  }

  @SubscribeMessage('closeTransport')
  async handleCloseTransport(
    @MessageBody() data: { transportId: string; voiceRoomId?: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!data?.transportId)
      return { status: 'error', message: 'transportId required' };
    try {
      await this.voiceService.closeTransport(data.transportId);

      // Broadcast that user stopped speaking when closing transport
      if (data.voiceRoomId) {
        const userId = this.extractUserIdFromToken(client);
        if (userId) {
          const roomId = `voice:${data.voiceRoomId}`;
          this.server.to(roomId).emit('user:speaking', {
            userId,
            isSpeaking: false,
          });
        }
      }

      return { status: 'ok' };
    } catch (err: any) {
      this.logger.error('closeTransport error', err?.stack || err);
      return {
        status: 'error',
        message: err?.message || 'closeTransport failed',
      };
    }
  }
}
