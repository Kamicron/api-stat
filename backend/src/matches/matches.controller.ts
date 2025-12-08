import { Body, Controller, Post } from '@nestjs/common';
import { MatchesService } from './matches.service';

class MatchDto {
  matchId: string;
  eventId?: number;
}

@Controller('admin/matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  // Simple preview: appelle Leetify et renvoie les données brutes sans sauvegarde.
  @Post('preview')
  async previewMatch(@Body() body: MatchDto) {
    const { matchId } = body;
    return this.matchesService.previewMatch(matchId);
  }

  // Import + sauvegarde du match et des stats pour les joueurs trackés.
  @Post('import')
  async importMatch(@Body() body: MatchDto) {
    const { matchId, eventId } = body;
    return this.matchesService.importMatch(matchId, eventId);
  }
}
