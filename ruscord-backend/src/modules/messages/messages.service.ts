import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from 'src/entities/message.entity';

export interface CreateMessageInput {
  content: string;
  channelId: string;
  userId: string;
  fileId?: string;
}

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepo: Repository<Message>,
  ) {}

  async create(input: CreateMessageInput): Promise<Message> {
    const message = this.messageRepo.create({
      content: input.content,
      channelId: input.channelId,
      authorId: input.userId,
      fileId: input.fileId,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);
    const saved = await this.messageRepo.save(message);
    const result = Array.isArray(saved)
      ? (saved[0] as Message)
      : (saved as Message);
    // Load author information
    return this.findOne(result.id);
  }

  async findByChannel(
    channelId: string,
    limit = 50,
    offset = 0,
  ): Promise<Message[]> {
    return this.messageRepo.find({
      where: { channelId },
      relations: ['author', 'reactions'],
      order: { createdAt: 'DESC' },
      skip: offset,
      take: limit,
    });
  }

  async findOne(id: string): Promise<Message> {
    const message = await this.messageRepo.findOne({
      where: { id },
      relations: ['author', 'reactions'],
    });
    if (!message) throw new NotFoundException(`Message ${id} not found`);
    return message;
  }

  async update(id: string, content: string): Promise<Message> {
    await this.messageRepo.update(id, {
      content,
      updatedAt: new Date(),
    } as any);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const res = await this.messageRepo.delete(id);
    if (res.affected === 0)
      throw new NotFoundException(`Message ${id} not found`);
    return { deleted: true };
  }
}
