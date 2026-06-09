import { Module } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessagesGateway } from './messages.gateway';
import { MessagesController } from './messages.controller';
import { ReactionsModule } from './reactions/reactions.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Message } from 'src/entities/message.entity';

@Module({
  controllers: [MessagesController],
  providers: [MessagesService, MessagesGateway],
  imports: [TypeOrmModule.forFeature([Message]), ReactionsModule],
  exports: [MessagesService],
})
export class MessagesModule {}
