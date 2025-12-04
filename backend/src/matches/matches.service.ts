import { Injectable } from '@nestjs/common';
import { LeetifyService } from './leetify.service';

@Injectable()
export class MatchesService {
  constructor(private readonly leetifyService: LeetifyService) {}

  async importMatch(matchId: string) {
    // Pour l'instant, on fait juste le call Leetify et on renvoie la réponse brute.
    // Plus tard : filtrer vos 5 joueurs + sauvegarder en base.
    const matchData = await this.leetifyService.fetchMatch(matchId);
    return matchData;
  }
}
