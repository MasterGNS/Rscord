import { Module } from '@nestjs/common';
import { ParticipantsService } from './participants.service';
import { ParticipantsController } from './participants.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VoiceParticipant } from 'src/entities/voiceParticipant.entity';

@Module({
  imports: [TypeOrmModule.forFeature([VoiceParticipant])],
  controllers: [ParticipantsController],
  providers: [ParticipantsService],
})
export class ParticipantsModule {}
