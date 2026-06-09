import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Channel } from './channel.entity';
import { VoiceParticipant } from './voiceParticipant.entity';
import { File } from './file.entity';
import { VoiceServerData } from 'src/common/constants';

@Entity({ name: 'voice_rooms' })
export class VoiceRoom {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Channel, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'channel_id' })
  channel: Channel;

  @Column({ name: 'channel_id', type: 'uuid' })
  channelId: string;

  // данные SFU/mediasoup (jsonb)
  @Column({ name: 'server_data', type: 'jsonb', nullable: true })
  serverData?: VoiceServerData | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @OneToMany(() => VoiceParticipant, (vp) => vp.voiceRoom)
  participants: VoiceParticipant[];

  @OneToMany(() => File, (f) => f.voiceRoom)
  files: File[];
}
