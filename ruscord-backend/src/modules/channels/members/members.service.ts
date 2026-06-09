import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChannelMember } from 'src/entities/channelMember.entity';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';

@Injectable()
export class MembersService {
  constructor(
    @InjectRepository(ChannelMember)
    private readonly membersRepo: Repository<ChannelMember>,
  ) {}

  async create(createMemberDto: CreateMemberDto): Promise<ChannelMember> {
    const m = this.membersRepo.create(createMemberDto as any);
    const saved = (await this.membersRepo.save(m as any)) as unknown;
    return Array.isArray(saved)
      ? (saved[0] as ChannelMember)
      : (saved as ChannelMember);
  }

  async findAll(): Promise<ChannelMember[]> {
    return this.membersRepo.find();
  }

  async findOne(id: string): Promise<ChannelMember> {
    const m = await this.membersRepo.findOne({ where: { id } });
    if (!m) throw new NotFoundException(`ChannelMember ${id} not found`);
    return m;
  }

  async update(
    id: string,
    updateMemberDto: UpdateMemberDto,
  ): Promise<ChannelMember> {
    await this.membersRepo.update(id, updateMemberDto as any);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const res = await this.membersRepo.delete(id);
    if (res.affected === 0)
      throw new NotFoundException(`ChannelMember ${id} not found`);
    return { deleted: true };
  }
}
