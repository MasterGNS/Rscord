import { Module } from '@nestjs/common';
import { MembersService } from './members.service';
import { MembersController } from './members.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChannelMember } from 'src/entities/channelMember.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ChannelMember])],
  controllers: [MembersController],
  providers: [MembersService],
})
export class MembersModule {}
