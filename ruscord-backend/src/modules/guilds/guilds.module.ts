import { Module } from '@nestjs/common';
import { GuildsService } from './guilds.service';
import { GuildsController } from './guilds.controller';
import { MembersModule } from './members/members.module';
import { BansModule } from './bans/bans.module';
import { InvitesModule } from './invites/invites.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Guild } from 'src/entities/guild.entity';
import { Channel } from 'src/entities/channel.entity';
import { VoiceRoom } from 'src/entities/voiceRoom.entity';
import { GuildMember } from 'src/entities/guildMember.entity';
import { GuildRoleEntity } from 'src/entities/guildRole.entity';
import { User } from 'src/entities/user.entity';
import { Message } from 'src/entities/message.entity';
import { RolesModule } from './roles/roles.module';
import { ChannelsModule } from '../channels/channels.module';

@Module({
  controllers: [GuildsController],
  providers: [GuildsService],
  imports: [
    TypeOrmModule.forFeature([
      Guild,
      Channel,
      VoiceRoom,
      GuildMember,
      GuildRoleEntity,
      User,
      Message,
    ]),
    MembersModule,
    BansModule,
    InvitesModule,
    RolesModule,
    ChannelsModule,
  ],
})
export class GuildsModule {}
