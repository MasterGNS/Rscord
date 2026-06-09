import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ban } from 'src/entities/ban.entity';
import { CreateBanDto } from './dto/create-ban.dto';
import { UpdateBanDto } from './dto/update-ban.dto';

@Injectable()
export class BansService {
  constructor(
    @InjectRepository(Ban)
    private readonly banRepo: Repository<Ban>,
  ) {}

  async create(createBanDto: CreateBanDto): Promise<Ban> {
    const b = this.banRepo.create(createBanDto as any);
    const saved = (await this.banRepo.save(b as any)) as unknown;
    return Array.isArray(saved) ? (saved[0] as Ban) : (saved as Ban);
  }

  async findAll(): Promise<Ban[]> {
    return this.banRepo.find();
  }

  async findOne(id: string): Promise<Ban> {
    const b = await this.banRepo.findOne({ where: { id } });
    if (!b) throw new NotFoundException(`Ban ${id} not found`);
    return b;
  }

  async update(id: string, updateBanDto: UpdateBanDto): Promise<Ban> {
    await this.banRepo.update(id, updateBanDto as any);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const res = await this.banRepo.delete(id);
    if (res.affected === 0) throw new NotFoundException(`Ban ${id} not found`);
    return { deleted: true };
  }
}
