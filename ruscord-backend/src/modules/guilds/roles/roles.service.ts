import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GuildRoleEntity } from 'src/entities/guildRole.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(GuildRoleEntity)
    private readonly rolesRepo: Repository<GuildRoleEntity>,
  ) {}

  async createRole(guildId: string, dto: CreateRoleDto, creatorId?: string) {
    const r = this.rolesRepo.create({
      guildId,
      name: dto.name,
      permissions: dto.permissions || null,
      createdById: creatorId,
    } as any);
    const saved = (await this.rolesRepo.save(r as any)) as unknown;
    return Array.isArray(saved)
      ? (saved[0] as GuildRoleEntity)
      : (saved as GuildRoleEntity);
  }

  async updateRole(id: string, dto: UpdateRoleDto) {
    await this.rolesRepo.update(id, dto as any);
    const r = await this.rolesRepo.findOne({ where: { id } });
    if (!r) throw new NotFoundException(`Role ${id} not found`);
    return r;
  }

  async removeRole(id: string) {
    const res = await this.rolesRepo.delete(id);
    if (res.affected === 0) throw new NotFoundException(`Role ${id} not found`);
    return { deleted: true };
  }

  async findAllByGuild(guildId: string) {
    return this.rolesRepo.find({ where: { guildId } });
  }
}
