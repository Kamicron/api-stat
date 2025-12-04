import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { MatchesService } from './matches.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

class ImportMatchDto {
  matchId: string;
}

@Controller('admin/matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Post('import')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async importMatch(@Body() body: ImportMatchDto) {
    const { matchId } = body;
    return this.matchesService.importMatch(matchId);
  }
}
