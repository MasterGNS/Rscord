import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { VoiceRoom } from './voiceRoom.entity';
import { User } from './user.entity';

@Entity({ name: 'voice_participants' })
export class VoiceParticipant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => VoiceRoom, (vr) => vr.participants, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'voice_room_id' })
  voiceRoom: VoiceRoom;

  @Column({ name: 'voice_room_id', type: 'uuid' })
  voiceRoomId: string;

  @ManyToOne(() => User, (u) => u.voiceParticipations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'muted', type: 'boolean', default: false })
  muted: boolean;

  @Column({ name: 'is_speaking', type: 'boolean', default: false })
  isSpeaking: boolean;

  @Column({ name: 'is_audio_enabled', type: 'boolean', default: true })
  isAudioEnabled: boolean;

  @Column({ name: 'is_video_enabled', type: 'boolean', default: false })
  isVideoEnabled: boolean;

  @CreateDateColumn({ name: 'joined_at' })
  joinedAt: Date;
}
