import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  Index,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { GuildMember } from './guildMember.entity';
import { Channel } from './channel.entity';
import { Invitation } from './invitation.entity';
import { File } from './file.entity';
import { GuildRoleEntity } from './guildRole.entity';

@Entity({ name: 'guilds' })
export class Guild {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @ManyToOne(() => User, (u) => u.ownedGuilds, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'owner_id' })
  owner?: User;

  @Column({ name: 'owner_id', type: 'uuid', nullable: true })
  ownerId?: string | null;

  @Column({ name: 'is_public', type: 'boolean', default: true })
  isPublic: boolean;

  @Column({ name: 'invite_code', type: 'text', nullable: true })
  inviteCode?: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => GuildMember, (gm) => gm.guild)
  members: GuildMember[];

  @OneToMany(() => Channel, (c) => c.guild)
  channels: Channel[];

  @OneToMany(() => Invitation, (i) => i.guild)
  invitations: Invitation[];

  @OneToMany(() => File, (f) => f.guild)
  files: File[];

  @OneToMany(() => GuildRoleEntity, (r) => r.guild)
  roles: GuildRoleEntity[];
}
