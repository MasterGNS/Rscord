import { Module } from '@nestjs/common';
import { MembersService } from './members.service';
import { MembersController } from './members.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GuildMember } from 'src/entities/guildMember.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GuildMember])],
  controllers: [MembersController],
  providers: [MembersService],
})
export class MembersModule {}
