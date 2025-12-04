import { Body, Controller, Post } from '@nestjs/common';
import { MatchesService } from './matches.service';

class ImportMatchDto {
  matchId: string;
}

@Controller('admin/matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Post('import')
  async importMatch(@Body() body: ImportMatchDto) {
    const { matchId } = body;
    return this.matchesService.importMatch(matchId);
  }
}
