import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MatchesController } from './matches.controller';
import { MatchesService } from './matches.service';
import { LeetifyService } from './leetify.service';
import { Match } from './match.entity';
import { MatchPlayerStats } from './match-player-stats.entity';
import { Player } from '../players/player.entity';
import { Event } from '../events/event.entity';

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([Match, MatchPlayerStats, Player, Event])],
  controllers: [MatchesController],
  providers: [MatchesService, LeetifyService],
})
export class MatchesModule {}
