import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from 'src/entities/message.entity';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private readonly messagesRepo: Repository<Message>,
  ) {}

  async create(createMessageDto: CreateMessageDto): Promise<Message> {
    const m = this.messagesRepo.create(createMessageDto as any);
    const saved = (await this.messagesRepo.save(m as any)) as unknown;
    return Array.isArray(saved) ? (saved[0] as Message) : (saved as Message);
  }

  async findAll(): Promise<Message[]> {
    return this.messagesRepo.find();
  }

  async findOne(id: string): Promise<Message> {
    const m = await this.messagesRepo.findOne({ where: { id } });
    if (!m) throw new NotFoundException(`Message ${id} not found`);
    return m;
  }

  async update(
    id: string,
    updateMessageDto: UpdateMessageDto,
  ): Promise<Message> {
    await this.messagesRepo.update(id, updateMessageDto as any);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const res = await this.messagesRepo.delete(id);
    if (res.affected === 0)
      throw new NotFoundException(`Message ${id} not found`);
    return { deleted: true };
  }
}
