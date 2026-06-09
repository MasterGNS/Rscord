import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VoiceParticipant } from 'src/entities/voiceParticipant.entity';
import { CreateParticipantDto } from './dto/create-participant.dto';
import { UpdateParticipantDto } from './dto/update-participant.dto';

@Injectable()
export class ParticipantsService {
  constructor(
    @InjectRepository(VoiceParticipant)
    private readonly participantsRepo: Repository<VoiceParticipant>,
  ) {}

  async create(
    createParticipantDto: CreateParticipantDto,
  ): Promise<VoiceParticipant> {
    const p = this.participantsRepo.create(createParticipantDto as any);
    const saved = (await this.participantsRepo.save(p as any)) as unknown;
    return Array.isArray(saved)
      ? (saved[0] as VoiceParticipant)
      : (saved as VoiceParticipant);
  }

  async findAll(): Promise<VoiceParticipant[]> {
    return this.participantsRepo.find();
  }

  async findOne(id: string): Promise<VoiceParticipant> {
    const p = await this.participantsRepo.findOne({ where: { id } });
    if (!p) throw new NotFoundException(`VoiceParticipant ${id} not found`);
    return p;
  }

  async update(
    id: string,
    updateParticipantDto: UpdateParticipantDto,
  ): Promise<VoiceParticipant> {
    await this.participantsRepo.update(id, updateParticipantDto as any);
    return this.findOne(id);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const res = await this.participantsRepo.delete(id);
    if (res.affected === 0)
      throw new NotFoundException(`VoiceParticipant ${id} not found`);
    return { deleted: true };
  }
}
