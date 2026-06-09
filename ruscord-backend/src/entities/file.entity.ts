import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Message } from './message.entity';
import { Guild } from './guild.entity';
import { Channel } from './channel.entity';
import { VoiceRoom } from './voiceRoom.entity';
import type { FileMeta } from 'src/common/constants';

@Entity({ name: 'files' })
export class File {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // храним мета как jsonb, но со строго типизированным интерфейсом FileMeta
  @Column({ type: 'jsonb' })
  meta: FileMeta;

  // кто загрузил (если есть)
  @ManyToOne(() => User, (u) => u.uploadedFiles, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'uploaded_by_id' })
  uploadedBy: User;

  // привязки к сущностям (не создают дополнительных таблиц)
  @ManyToOne(() => Message, (m) => m.attachments, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'message_id' })
  message?: Message | null;

  @ManyToOne(() => Channel, (c) => c.files, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'channel_id' })
  channel?: Channel | null;

  @ManyToOne(() => Guild, (g) => g.files, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'guild_id' })
  guild?: Guild | null;

  @ManyToOne(() => VoiceRoom, (v) => v.files, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'voice_room_id' })
  voiceRoom?: VoiceRoom | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
