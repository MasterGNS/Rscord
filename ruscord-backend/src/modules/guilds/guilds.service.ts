import {
  Injectable,
  NotFoundException,
  HttpException,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Guild } from 'src/entities/guild.entity';
import { CreateGuildDto } from './dto/create-guild.dto';
import { UpdateGuildDto } from './dto/update-guild.dto';
import { Channel } from 'src/entities/channel.entity';
import { ChannelType } from 'src/common/constants';
import { VoiceRoom } from 'src/entities/voiceRoom.entity';
import { GuildMember } from 'src/entities/guildMember.entity';
import { GuildRole } from 'src/common/constants';
import { User } from 'src/entities/user.entity';
import { Message } from 'src/entities/message.entity';
import * as crypto from 'crypto';

@Injectable()
export class GuildsService {
  constructor(
    @InjectRepository(Guild)
    private readonly guildRepo: Repository<Guild>,
    @InjectRepository(Channel)
    private readonly channelRepo: Repository<Channel>,
    @InjectRepository(VoiceRoom)
    private readonly voiceRepo: Repository<VoiceRoom>,
    @InjectRepository(GuildMember)
    private readonly membersRepo: Repository<GuildMember>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(Message)
    private readonly messagesRepo: Repository<Message>,
    private readonly dataSource: DataSource,
  ) {}

  async create(
    createGuildDto: CreateGuildDto,
    ownerId?: string,
  ): Promise<Guild> {
    const owner = ownerId || createGuildDto.ownerId;

    // Handle isPrivate - convert to isPublic (inverse)
    const isPublic = createGuildDto.isPrivate
      ? false
      : (createGuildDto.isPublic ?? true);

    // Generate invite code for private guilds
    let inviteCode: string | null = null;
    if (!isPublic) {
      inviteCode = this.generateInviteCode();
    }

    console.log('Creating guild:', { ownerId: owner, isPublic, inviteCode });

    const g = this.guildRepo.create({
      ...createGuildDto,
      ownerId: owner,
      isPublic,
      inviteCode,
    } as any);
    const saved = (await this.guildRepo.save(g as any)) as unknown;
    const guild = Array.isArray(saved) ? (saved[0] as Guild) : (saved as Guild);

    console.log('Guild created:', { id: guild.id, isPublic: guild.isPublic });

    // create default text channel
    const text = this.channelRepo.create({
      guildId: guild.id,
      type: ChannelType.TEXT,
      name: 'general',
      createdById: owner || null,
      isPrivate: false,
    } as any);
    await this.channelRepo.save(text as any);

    // create default voice channel + voice room
    const voiceChannel = this.channelRepo.create({
      guildId: guild.id,
      type: ChannelType.VOICE,
      name: 'General Voice',
      createdById: owner || null,
      isPrivate: false,
    } as any);
    const savedVoiceChannel = (await this.channelRepo.save(
      voiceChannel as any,
    )) as Channel;

    const vr = this.voiceRepo.create({
      channelId: savedVoiceChannel.id,
    } as any);
    await this.voiceRepo.save(vr as any);

    // create owner member with full permissions
    if (owner) {
      try {
        const ownerMember = this.membersRepo.create({
          guildId: guild.id,
          userId: owner,
          role: GuildRole.OWNER,
          permissions: {
            manageGuild: true,
            manageChannels: true,
            kickMembers: true,
            banMembers: true,
            manageMessages: true,
          },
        } as any);
        const savedMember = await this.membersRepo.save(ownerMember as any);
        console.log('Owner member created:', {
          guildId: guild.id,
          userId: owner,
          saved: !!savedMember,
        });
      } catch (err) {
        console.error('Error creating owner member:', err);
        throw err;
      }
    } else {
      console.warn('No owner provided for guild:', guild.id);
    }

    return guild;
  }

  async findAll(): Promise<Guild[]> {
    return this.guildRepo.find();
  }

  async findUserGuilds(userId: string): Promise<Guild[]> {
    console.log('Loading guilds for user:', userId);
    // Using query builder to ensure proper joins
    const members = await this.dataSource
      .createQueryBuilder()
      .select('guild')
      .from(Guild, 'guild')
      .innerJoin(GuildMember, 'member', 'member.guild_id = guild.id')
      .where('member.user_id = :userId', { userId })
      .getMany();
    console.log(
      'Found guilds:',
      members.map((g) => ({ id: g.id, name: g.name, isPublic: g.isPublic })),
    );
    return members;
  }

  async checkMembership(userId: string, guildId: string): Promise<boolean> {
    const member = await this.membersRepo.findOne({
      where: { userId, guildId },
    });
    return !!member;
  }

  async checkOwnership(userId: string, guildId: string): Promise<boolean> {
    const guild = await this.guildRepo.findOne({ where: { id: guildId } });
    return guild?.ownerId === userId;
  }

  async findOne(id: string): Promise<Guild> {
    const guild = await this.guildRepo.findOne({ where: { id } });
    if (!guild) throw new NotFoundException(`Guild ${id} not found`);
    return guild;
  }

  async update(id: string, updateGuildDto: UpdateGuildDto): Promise<Guild> {
    await this.guildRepo.update(id, updateGuildDto as any);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const res = await this.guildRepo.delete(id);
    if (res.affected === 0)
      throw new NotFoundException(`Guild ${id} not found`);
    return { deleted: true };
  }

  private generateInviteCode(): string {
    return crypto.randomBytes(8).toString('hex');
  }

  async sendGuildInvitation(
    guildId: string,
    targetUserId: string,
    senderId: string,
  ): Promise<{ message: string; inviteCode: string }> {
    // Check guild exists and is private
    const guild = await this.guildRepo.findOne({ where: { id: guildId } });
    if (!guild) {
      throw new NotFoundException(`Guild ${guildId} not found`);
    }

    if (guild.isPublic) {
      throw new BadRequestException(
        'Can only send invitations for private guilds',
      );
    }

    // Check sender is guild owner
    if (guild.ownerId !== senderId) {
      throw new HttpException(
        'Only guild owner can send invitations',
        HttpStatus.FORBIDDEN,
      );
    }

    // Check target user exists
    const targetUser = await this.usersRepo.findOne({
      where: { id: targetUserId },
    });
    if (!targetUser) {
      throw new NotFoundException('Target user not found');
    }

    // Check target is not already a member
    const isMember = await this.membersRepo.findOne({
      where: { userId: targetUserId, guildId },
    });
    if (isMember) {
      throw new BadRequestException('User is already a member of this guild');
    }

    // Get or create DM channel between sender and target
    const dmChannel = await this.getOrCreateDM(senderId, targetUserId);

    // Create invitation message
    const inviteCode = guild.inviteCode || this.generateInviteCode();
    const inviteLink = `https://ruscord.local/guild-invite/${inviteCode}`;
    const messageText = `🎉 Приглашение в гильдию!\n\n${guild.name} приглашает вас присоединиться!\n\nПеревод: ${inviteLink}`;

    const message = this.messagesRepo.create({
      channelId: dmChannel.id,
      authorId: senderId,
      content: messageText,
      isSystem: true,
    } as any);

    await this.messagesRepo.save(message as any);

    return {
      message: 'Invitation sent successfully',
      inviteCode,
    };
  }

  private async getOrCreateDM(
    userId1: string,
    userId2: string,
  ): Promise<Channel> {
    // Check if DM exists
    const existingDM = await this.channelRepo
      .createQueryBuilder('channel')
      .leftJoinAndSelect('channel.members', 'members')
      .where('channel.guildId IS NULL')
      .andWhere('channel.type = :type', { type: ChannelType.DM })
      .getMany();

    const dmBetweenUsers = existingDM.find((dm) => {
      const memberIds = dm.members.map((m) => m.userId);
      return memberIds.includes(userId1) && memberIds.includes(userId2);
    });

    if (dmBetweenUsers) {
      return dmBetweenUsers;
    }

    // Create new DM channel
    const dmChannel = this.channelRepo.create({
      type: ChannelType.DM,
      name: `DM-${userId1}-${userId2}`,
      guildId: null,
      isPrivate: true,
    } as any);

    const savedChannel = await this.channelRepo.save(dmChannel as any);

    // Add both users as members
    await this.dataSource.query(
      `INSERT INTO "channel_members" ("channel_id", "user_id") VALUES ($1, $2), ($1, $3)`,
      [savedChannel.id, userId1, userId2],
    );

    return savedChannel;
  }

  async acceptGuildInvitation(
    code: string,
    userId: string,
  ): Promise<{ message: string; guildId: string }> {
    // Find guild by invite code
    const guild = await this.guildRepo.findOne({
      where: { inviteCode: code },
    });

    if (!guild) {
      throw new NotFoundException('Invalid invite code');
    }

    // Check if user is already a member
    const isMember = await this.membersRepo.findOne({
      where: { userId, guildId: guild.id },
    });

    if (isMember) {
      throw new BadRequestException('User is already a member of this guild');
    }

    // Add user to guild
    const guildMember = this.membersRepo.create({
      userId,
      guildId: guild.id,
      role: GuildRole.MEMBER,
    });

    await this.membersRepo.save(guildMember);

    return {
      message: 'Successfully joined guild',
      guildId: guild.id,
    };
  }

  async getGuildMembers(
    guildId: string,
    userId: string,
  ): Promise<GuildMember[]> {
    // Check if requester is a member
    const isMember = await this.checkMembership(userId, guildId);
    if (!isMember) {
      throw new HttpException('Access denied', HttpStatus.FORBIDDEN);
    }

    return this.membersRepo.find({
      where: { guildId },
      relations: ['user'],
    });
  }

  async updateMemberRole(
    guildId: string,
    memberId: string,
    role: GuildRole,
    permissions?: any,
    requesterId?: string,
  ): Promise<GuildMember> {
    // Check if requester ID is provided
    if (!requesterId) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    // Check if requester is guild owner
    const isOwner = await this.checkOwnership(requesterId, guildId);
    if (!isOwner) {
      throw new HttpException(
        'Only guild owner can manage roles',
        HttpStatus.FORBIDDEN,
      );
    }

    // Find member
    const member = await this.membersRepo.findOne({
      where: { id: memberId, guildId },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    // Cannot demote owner
    if (member.role === GuildRole.OWNER) {
      throw new BadRequestException('Cannot change owner role');
    }

    console.log(
      `Updating member ${member.userId} role to ${role} in guild ${guildId}`,
    );

    member.role = role;
    if (permissions) {
      member.permissions = permissions;
    } else {
      // Set default permissions based on role
      if (role === GuildRole.OWNER) {
        member.permissions = {
          manageGuild: true,
          manageChannels: true,
          kickMembers: true,
          banMembers: true,
          manageMessages: true,
          manageRoles: true,
        };
      } else {
        member.permissions = {
          manageGuild: false,
          manageChannels: false,
          kickMembers: false,
          banMembers: false,
          manageMessages: false,
          manageRoles: false,
        };
      }
    }

    const updated = await this.membersRepo.save(member);
    console.log(`Member ${member.userId} role updated to ${role}`);
    return updated;
  }

  async removeMember(
    guildId: string,
    memberId: string,
    requesterId: string,
  ): Promise<{ message: string }> {
    // Check if requester is guild owner
    const isOwner = await this.checkOwnership(requesterId, guildId);
    if (!isOwner) {
      throw new HttpException(
        'Only guild owner can remove members',
        HttpStatus.FORBIDDEN,
      );
    }

    // Find member
    const member = await this.membersRepo.findOne({
      where: { id: memberId, guildId },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    // Cannot remove owner
    if (member.role === GuildRole.OWNER) {
      throw new BadRequestException('Cannot remove guild owner');
    }

    await this.membersRepo.remove(member);
    console.log(`Member ${member.userId} removed from guild ${guildId}`);

    return { message: 'Member removed successfully' };
  }
}
