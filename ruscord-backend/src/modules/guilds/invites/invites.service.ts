import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { Invitation } from 'src/entities/invitation.entity';
import { CreateInviteDto } from './dto/create-invite.dto';
import { UpdateInviteDto } from './dto/update-invite.dto';

@Injectable()
export class InvitesService {
  constructor(
    @InjectRepository(Invitation)
    private readonly invitesRepo: Repository<Invitation>,
  ) {}

  async create(createInviteDto: CreateInviteDto): Promise<Invitation> {
    if (
      !('code' in (createInviteDto as any)) ||
      !(createInviteDto as any).code
    ) {
      (createInviteDto as any).code = randomBytes(6).toString('hex');
    }
    const i = this.invitesRepo.create(createInviteDto as any);
    const saved = (await this.invitesRepo.save(i as any)) as unknown;
    return Array.isArray(saved)
      ? (saved[0] as Invitation)
      : (saved as Invitation);
  }

  async findAll(): Promise<Invitation[]> {
    return this.invitesRepo.find();
  }

  async findOne(id: string): Promise<Invitation> {
    const inv = await this.invitesRepo.findOne({ where: { id } });
    if (!inv) throw new NotFoundException(`Invitation ${id} not found`);
    return inv;
  }

  async update(
    id: string,
    updateInviteDto: UpdateInviteDto,
  ): Promise<Invitation> {
    await this.invitesRepo.update(id, updateInviteDto as any);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const res = await this.invitesRepo.delete(id);
    if (res.affected === 0)
      throw new NotFoundException(`Invitation ${id} not found`);
    return { deleted: true };
  }
}
