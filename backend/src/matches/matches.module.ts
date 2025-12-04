import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MatchesController } from './matches.controller';
import { MatchesService } from './matches.service';
import { LeetifyService } from './leetify.service';

@Module({
  imports: [ConfigModule],
  controllers: [MatchesController],
  providers: [MatchesService, LeetifyService],
})
export class MatchesModule {}
