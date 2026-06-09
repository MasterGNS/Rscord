import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from 'src/entities/user.entity';
import { Channel } from 'src/entities/channel.entity';
import { ChannelMember } from 'src/entities/channelMember.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FilesModule } from '../files/files.module';
import { File } from 'src/entities/file.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, File, Channel, ChannelMember]),
    FilesModule,
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
