import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { UserStatus } from 'src/common/constants';
import { Guild } from './guild.entity';
import { GuildMember } from './guildMember.entity';
import { ChannelMember } from './channelMember.entity';
import { Message } from './message.entity';
import { Reaction } from './reaction.entity';
import { File } from './file.entity';
import { VoiceParticipant } from './voiceParticipant.entity';
import { Ban } from './ban.entity';

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column({ type: 'text', unique: true })
  email: string;

  @Index()
  @Column({ type: 'text' })
  username: string;

  @Column({ type: 'text', name: 'password_hash' })
  password: string;

  @Column({ type: 'enum', enum: UserStatus, default: UserStatus.ONLINE })
  status: UserStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'last_seen', type: 'timestamptz', nullable: true })
  lastSeen?: Date | null;

  @OneToOne(() => File, {
    nullable: true,
    cascade: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'avatar_id' })
  avatar?: File | null;

  @OneToMany(() => Guild, (g) => g.owner)
  ownedGuilds: Guild[];

  @OneToMany(() => GuildMember, (gm) => gm.user)
  guildMemberships: GuildMember[];

  @OneToMany(() => ChannelMember, (cm) => cm.user)
  channelMemberships: ChannelMember[];

  @OneToMany(() => Message, (m) => m.author)
  messages: Message[];

  @OneToMany(() => Reaction, (r) => r.user)
  reactions: Reaction[];

  @OneToMany(() => File, (f) => f.uploadedBy)
  uploadedFiles: File[];

  @OneToMany(() => VoiceParticipant, (vp) => vp.user)
  voiceParticipations: VoiceParticipant[];

  @OneToMany(() => Ban, (b) => b.user)
  bans: Ban[];
}
