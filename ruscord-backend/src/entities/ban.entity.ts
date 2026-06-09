import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Guild } from './guild.entity';

@Entity({ name: 'ban_list' })
export class Ban {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // забаненный пользователь
  @ManyToOne(() => User, (u) => u.bans, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  // если бан в рамках гильдии
  @ManyToOne(() => Guild, (g) => g.members, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'guild_id' })
  guild?: Guild | null;

  @Column({ name: 'guild_id', type: 'uuid', nullable: true })
  guildId?: string | null;

  @Column({ type: 'text', nullable: true })
  reason?: string | null;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt?: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
