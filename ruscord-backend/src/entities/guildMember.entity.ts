import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  Index,
  JoinColumn,
} from 'typeorm';
import { GuildRole, Permissions } from 'src/common/constants';
import { Guild } from './guild.entity';
import { User } from './user.entity';
import { GuildRoleEntity } from './guildRole.entity';

@Entity({ name: 'guild_members' })
@Index(['guildId', 'userId'], { unique: true })
export class GuildMember {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Guild, (g) => g.members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'guild_id' })
  guild: Guild;

  @Column({ name: 'guild_id', type: 'uuid' })
  guildId: string;

  @ManyToOne(() => User, (u) => u.guildMemberships, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ type: 'enum', enum: GuildRole, default: GuildRole.MEMBER })
  role: GuildRole;

  @Column({ type: 'jsonb', nullable: true })
  permissions?: Permissions | null;

  @ManyToOne(() => GuildRoleEntity, { nullable: true })
  @JoinColumn({ name: 'custom_role_id' })
  customRole?: GuildRoleEntity;

  @Column({ name: 'custom_role_id', type: 'uuid', nullable: true })
  customRoleId?: string | null;

  @CreateDateColumn({ name: 'joined_at' })
  joinedAt: Date;
}
