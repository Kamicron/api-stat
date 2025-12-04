import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { MatchesModule } from './matches/matches.module';

@Module({
  imports: [AuthModule, MatchesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
