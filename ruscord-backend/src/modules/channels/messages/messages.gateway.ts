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
import { MessagesService } from './messages.service';

@WebSocketGateway({ namespace: '/messages', cors: { origin: '*' } })
export class MessagesGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(MessagesGateway.name);

  constructor(private readonly messagesService: MessagesService) {}

  afterInit() {
    this.logger.log('MessagesGateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join')
  handleJoin(
    @MessageBody() data: { channelId: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!data?.channelId)
      return { status: 'error', message: 'channelId required' };
    const room = `channel:${data.channelId}`;
    client.join(room);
    client
      .to(room)
      .emit('userJoined', { clientId: client.id, channelId: data.channelId });
    return { status: 'ok', channelId: data.channelId };
  }

  @SubscribeMessage('leave')
  handleLeave(
    @MessageBody() data: { channelId: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!data?.channelId)
      return { status: 'error', message: 'channelId required' };
    const room = `channel:${data.channelId}`;
    client.leave(room);
    client
      .to(room)
      .emit('userLeft', { clientId: client.id, channelId: data.channelId });
    return { status: 'ok', channelId: data.channelId };
  }

  @SubscribeMessage('message')
  async handleMessage(
    @MessageBody() payload: any,
    @ConnectedSocket() client: Socket,
  ) {
    if (!payload?.channelId)
      return { status: 'error', message: 'channelId required' };
    try {
      const created = await this.messagesService.create(payload);
      const room = `channel:${payload.channelId}`;
      this.server.to(room).emit('messageCreated', created);
      return { status: 'ok', data: created };
    } catch (err: any) {
      this.logger.error('Failed to create message', err?.stack || err);
      return { status: 'error', message: err?.message || 'create failed' };
    }
  }
}
