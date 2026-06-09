import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GuildMember } from 'src/entities/guildMember.entity';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';

@Injectable()
export class MembersService {
  constructor(
    @InjectRepository(GuildMember)
    private readonly membersRepo: Repository<GuildMember>,
  ) {}

  async create(createMemberDto: CreateMemberDto): Promise<GuildMember> {
    const m = this.membersRepo.create(createMemberDto as any);
    const saved = (await this.membersRepo.save(m as any)) as unknown;
    return Array.isArray(saved)
      ? (saved[0] as GuildMember)
      : (saved as GuildMember);
  }

  async findAll(): Promise<GuildMember[]> {
    return this.membersRepo.find();
  }

  async findOne(id: string): Promise<GuildMember> {
    const m = await this.membersRepo.findOne({ where: { id } });
    if (!m) throw new NotFoundException(`GuildMember ${id} not found`);
    return m;
  }

  async update(
    id: string,
    updateMemberDto: UpdateMemberDto,
  ): Promise<GuildMember> {
    await this.membersRepo.update(id, updateMemberDto as any);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const res = await this.membersRepo.delete(id);
    if (res.affected === 0)
      throw new NotFoundException(`GuildMember ${id} not found`);
    return { deleted: true };
  }
}
