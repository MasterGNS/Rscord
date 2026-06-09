import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
  JoinColumn,
} from 'typeorm';
import { Channel } from './channel.entity';
import { User } from './user.entity';
import { Reaction } from './reaction.entity';
import { File } from './file.entity';

@Entity({ name: 'messages' })
@Index(['channelId', 'createdAt'])
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Channel, (c) => c.messages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'channel_id' })
  channel: Channel;

  @Column({ name: 'channel_id', type: 'uuid' })
  channelId: string;

  @ManyToOne(() => User, (u) => u.messages, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'author_id' })
  author?: User | null;

  @Column({ name: 'author_id', type: 'uuid', nullable: true })
  authorId?: string | null;

  @Column({ type: 'text', nullable: true })
  content?: string | null;

  // вложения хранятся в таблице files с message_id -> файлы привязаны к сообщению
  @OneToMany(() => File, (f) => f.message)
  attachments: File[];

  @OneToMany(() => Reaction, (r) => r.message)
  reactions: Reaction[];

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;

  @ManyToOne(() => Message, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reply_to' })
  replyTo?: Message | null;

  @Column({ name: 'reply_to', type: 'uuid', nullable: true })
  replyToId?: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'edited_at' })
  editedAt?: Date | null;
}
