import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ChannelType } from 'src/common/constants';
import { Guild } from './guild.entity';
import { User } from './user.entity';
import { ChannelMember } from './channelMember.entity';
import { Message } from './message.entity';
import { File } from './file.entity';

@Entity({ name: 'channels' })
export class Channel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // NULL для DMs или глобальных каналов
  @ManyToOne(() => Guild, (g) => g.channels, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'guild_id' })
  guild?: Guild | null;

  @Column({ name: 'guild_id', type: 'uuid', nullable: true })
  guildId?: string | null;

  @Column({ type: 'enum', enum: ChannelType })
  type: ChannelType;

  @Column({ type: 'text', nullable: true })
  name?: string | null;

  @Column({ name: 'is_private', type: 'boolean', default: false })
  isPrivate: boolean;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  createdBy?: User | null;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdById?: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => ChannelMember, (cm) => cm.channel)
  members: ChannelMember[];

  @OneToMany(() => Message, (m) => m.channel)
  messages: Message[];

  @OneToMany(() => File, (f) => f.channel)
  files: File[];
}
