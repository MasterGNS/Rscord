import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Channel } from 'src/entities/channel.entity';
import { Message } from 'src/entities/message.entity';
import { CreateChannelDto } from './dto/create-channel.dto';
import { UpdateChannelDto } from './dto/update-channel.dto';

@Injectable()
export class ChannelsService {
  constructor(
    @InjectRepository(Channel)
    private readonly channelRepo: Repository<Channel>,
    @InjectRepository(Message)
    private readonly messageRepo: Repository<Message>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createChannelDto: CreateChannelDto): Promise<Channel> {
    const c = this.channelRepo.create(createChannelDto as any);
    const saved = (await this.channelRepo.save(c as any)) as unknown;
    return Array.isArray(saved) ? (saved[0] as Channel) : (saved as Channel);
  }

  async findAll(): Promise<Channel[]> {
    return this.channelRepo.find();
  }

  async findByGuild(guildId: string): Promise<Channel[]> {
    return this.channelRepo.find({ where: { guildId } });
  }

  async findOne(id: string): Promise<Channel> {
    const channel = await this.channelRepo.findOne({ where: { id } });
    if (!channel) throw new NotFoundException(`Channel ${id} not found`);
    return channel;
  }

  async update(
    id: string,
    updateChannelDto: UpdateChannelDto,
  ): Promise<Channel> {
    await this.channelRepo.update(id, updateChannelDto as any);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const res = await this.channelRepo.delete(id);
    if (res.affected === 0)
      throw new NotFoundException(`Channel ${id} not found`);
    return { deleted: true };
  }

  async searchByGuild(
    guildId: string,
    query: string,
    limit = 20,
  ): Promise<Channel[]> {
    try {
      return this.channelRepo
        .createQueryBuilder('channel')
        .where('channel.guildId = :guildId', { guildId })
        .andWhere('channel.name ILIKE :query', { query: `%${query}%` })
        .limit(Math.min(limit, 100))
        .getMany();
    } catch (error) {
      console.error('Channel search error:', error);
      return [];
    }
  }

  async getMessages(
    channelId: string,
    limit = 50,
    offset = 0,
  ): Promise<Message[]> {
    return this.messageRepo.find({
      where: { channelId },
      order: { createdAt: 'ASC' },
      take: limit,
      skip: offset,
      relations: ['author'],
    });
  }

  async createMessage(
    channelId: string,
    userId: string,
    content: string,
  ): Promise<Message> {
    const message = this.messageRepo.create({
      channelId,
      authorId: userId,
      content,
    });
    const saved = await this.messageRepo.save(message);
    // Загрузить автора для полного объекта
    const fullMessage = await this.messageRepo.findOne({
      where: { id: saved.id },
      relations: ['author'],
    });
    return fullMessage!;
  }
}
