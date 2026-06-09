import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reaction } from 'src/entities/reaction.entity';
import { CreateReactionDto } from './dto/create-reaction.dto';
import { UpdateReactionDto } from './dto/update-reaction.dto';

@Injectable()
export class ReactionsService {
  constructor(
    @InjectRepository(Reaction)
    private readonly reactionsRepo: Repository<Reaction>,
  ) {}

  // идемпотентное добавление: если реакция уже есть — вернуть её
  async create(createReactionDto: CreateReactionDto): Promise<Reaction> {
    const existing = await this.reactionsRepo.findOne({
      where: {
        messageId: (createReactionDto as any).messageId,
        userId: (createReactionDto as any).userId,
        emoji: (createReactionDto as any).emoji,
      },
    });
    if (existing) return existing;
    const r = this.reactionsRepo.create(createReactionDto as any);
    const saved = (await this.reactionsRepo.save(r as any)) as unknown;
    return Array.isArray(saved) ? (saved[0] as Reaction) : (saved as Reaction);
  }

  async findAll(): Promise<Reaction[]> {
    return this.reactionsRepo.find();
  }

  async findOne(id: string): Promise<Reaction> {
    const r = await this.reactionsRepo.findOne({ where: { id } });
    if (!r) throw new NotFoundException(`Reaction ${id} not found`);
    return r;
  }

  async update(
    id: string,
    updateReactionDto: UpdateReactionDto,
  ): Promise<Reaction> {
    await this.reactionsRepo.update(id, updateReactionDto as any);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const res = await this.reactionsRepo.delete(id);
    if (res.affected === 0)
      throw new NotFoundException(`Reaction ${id} not found`);
    return { deleted: true };
  }
}
