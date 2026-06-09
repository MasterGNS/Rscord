import { Module } from '@nestjs/common';
import { BansService } from './bans.service';
import { BansController } from './bans.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ban } from 'src/entities/ban.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Ban])],
  controllers: [BansController],
  providers: [BansService],
})
export class BansModule {}
