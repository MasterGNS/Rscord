import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { Channel } from 'src/entities/channel.entity';
import { ChannelMember } from 'src/entities/channelMember.entity';
import { Repository, DataSource } from 'typeorm';
import { FilesService } from '../files/files.service';
import { File } from 'src/entities/file.entity';
import { ChannelType } from 'src/common/constants';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Channel)
    private readonly channelRepository: Repository<Channel>,
    @InjectRepository(ChannelMember)
    private readonly channelMemberRepository: Repository<ChannelMember>,
    private fileService: FilesService,
    private dataSource: DataSource,
  ) {}
  async createUser(
    createUserDto: CreateUserDto,
    avatar: Express.Multer.File | null,
  ) {
    const { email, username, password } = createUserDto;
    const newUser = this.usersRepository.create({
      email,
      username,
      password: await bcrypt.hash(password, 10),
    });
    if (!avatar) {
      const user = await this.usersRepository.save(newUser);

      return { message: 'success', user, link: null };
    }
    const newAvatar = await this.fileService.uploadFile(avatar);
    newUser.avatar = newAvatar.file;
    const user = await this.usersRepository.save(newUser);
    return { message: 'success', user, link: newAvatar.link };
  }

  async getUserbyUsername(username: string) {
    const user = await this.usersRepository.findOne({ where: { username } });
    return { message: 'success', user };
  }

  async getUserByEmail(email: string) {
    const user = await this.usersRepository.findOne({ where: { email } });
    return { message: 'success', user };
  }

  async getUserbyId(id: string) {
    const user = await this.usersRepository.findOne({ where: { id } });
    return { message: 'success', user };
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.usersRepository.update(id, updateUserDto);
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return { message: 'success', userId: id };
  }

  async deleteUser(id: string) {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    const { id: userId } = await this.usersRepository.remove(user);
    return { message: 'success', userId };
  }

  async searchUsers(query: string, limit = 20) {
    try {
      console.log('Searching users with query:', query, 'limit:', limit);
      const q = `%${query}%`;
      console.log('Query pattern:', q);
      const users = await this.usersRepository
        .createQueryBuilder('user')
        .where('user.username ILIKE :q', { q })
        .orWhere('user.email ILIKE :q', { q })
        .limit(Math.min(limit, 100))
        .getMany();
      console.log('Found users:', users.length);
      return users.map((user) => ({
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
      }));
    } catch (error) {
      console.error('Search error:', error.message, error.stack);
      return [];
    }
  }

  async getDMs(userId: string) {
    try {
      // Get all DM channels where this user is a member
      // DM channels have guildId = null and type = DM
      // We need to use a different approach to load all members, not just the current user's membership
      const channels = await this.channelRepository
        .createQueryBuilder('channel')
        .leftJoinAndSelect('channel.members', 'members')
        .leftJoinAndSelect('members.user', 'user')
        .where('channel.guildId IS NULL')
        .andWhere('channel.type = :type', { type: ChannelType.DM })
        .getMany();

      // Filter to only channels where the current user is a member
      const dms = channels.filter((ch) =>
        ch.members.some((m) => m.userId === userId),
      );

      const result = dms.map((dm) => ({
        id: dm.id,
        username:
          dm.members.find((m) => m.userId !== userId)?.user?.username ||
          'Unknown',
        email: dm.members.find((m) => m.userId !== userId)?.user?.email || '',
        avatar:
          dm.members.find((m) => m.userId !== userId)?.user?.avatar || null,
      }));

      return result;
    } catch (error) {
      console.error('Error getting DMs:', error);
      return [];
    }
  }

  async createDM(userId: string, targetUserId: string) {
    try {
      // Check if DM already exists
      const existingDM = await this.channelRepository
        .createQueryBuilder('channel')
        .leftJoinAndSelect('channel.members', 'members')
        .where('channel.guildId IS NULL')
        .andWhere('channel.type = :type', { type: ChannelType.DM })
        .getMany();

      const dmBetweenUsers = existingDM.find((dm) => {
        const memberIds = dm.members.map((m) => m.userId);
        return memberIds.includes(userId) && memberIds.includes(targetUserId);
      });

      if (dmBetweenUsers) {
        return {
          id: dmBetweenUsers.id,
          username:
            dmBetweenUsers.members.find((m) => m.userId !== userId)?.user
              ?.username || 'Unknown',
          email:
            dmBetweenUsers.members.find((m) => m.userId !== userId)?.user
              ?.email || '',
        };
      }

      // Create new DM channel
      const targetUser = await this.usersRepository.findOne({
        where: { id: targetUserId },
      });

      if (!targetUser) {
        throw new NotFoundException('Target user not found');
      }

      const dmChannel = this.channelRepository.create({
        type: ChannelType.DM,
        name: `DM-${userId}-${targetUserId}`,
        guildId: null,
        isPrivate: true,
      });

      const savedChannel = await this.channelRepository.save(dmChannel);

      // Add both users as members using raw SQL via DataSource
      const channelId = savedChannel.id;
      await this.dataSource.query(
        `INSERT INTO "channel_members" ("channel_id", "user_id") VALUES ($1, $2), ($1, $3)`,
        [channelId, userId, targetUserId],
      );

      return {
        id: savedChannel.id,
        username: targetUser.username,
        email: targetUser.email,
        avatar: targetUser.avatar,
      };
    } catch (error) {
      console.error('Error creating DM:', error);
      throw new HttpException(
        'Failed to create DM',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
  ) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      throw new HttpException(
        'Current password is incorrect',
        HttpStatus.BAD_REQUEST,
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.usersRepository.update(userId, { password: hashedPassword });

    return { message: 'Password changed successfully', userId };
  }

  async changeUsername(userId: string, newUsername: string) {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if username already exists
    const existingUser = await this.usersRepository.findOne({
      where: { username: newUsername },
    });
    if (existingUser && existingUser.id !== userId) {
      throw new HttpException('Username already taken', HttpStatus.BAD_REQUEST);
    }

    await this.usersRepository.update(userId, { username: newUsername });

    return { message: 'Username changed successfully', userId };
  }
}
