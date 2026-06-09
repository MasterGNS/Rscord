import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Guild } from './guild.entity';
import { User } from './user.entity';

@Entity({ name: 'invitations' })
export class Invitation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Guild, (g) => g.invitations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'guild_id' })
  guild: Guild;

  @Column({ name: 'guild_id', type: 'uuid' })
  guildId: string;

  @Column({ type: 'text', unique: true })
  code: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  createdBy?: User | null;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdById?: string | null;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt?: Date | null;

  @Column({ name: 'max_uses', type: 'int', nullable: true })
  maxUses?: number | null;

  @Column({ name: 'uses', type: 'int', default: 0 })
  uses: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
