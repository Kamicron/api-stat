import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LeetifyService } from './leetify.service';
import { Match } from './match.entity';
import { MatchPlayerStats } from './match-player-stats.entity';
import { Player } from '../players/player.entity';
import { Event } from '../events/event.entity';

type LeetifyTeamScore = {
  team_number: number;
  score: number;
};

type LeetifyPlayerStats = {
  steam64_id: string;
  name: string;
  mvps: number;
  score: number;
  initial_team_number: number;
  total_kills: number;
  total_deaths: number;
  total_assists: number;
  kd_ratio: number;
  leetify_rating: number;
  ct_leetify_rating?: number | null;
  t_leetify_rating?: number | null;
  rounds_count: number;
  rounds_won: number;
  rounds_lost: number;
  total_damage: number;
  preaim?: number;
  reaction_time?: number;
  accuracy?: number;
  accuracy_enemy_spotted?: number;
  accuracy_head?: number;
  shots_fired_enemy_spotted?: number;
  shots_fired?: number;
  shots_hit_enemy_spotted?: number;
  shots_hit_friend?: number;
  shots_hit_friend_head?: number;
  shots_hit_foe?: number;
  shots_hit_foe_head?: number;
  utility_on_death_avg?: number;
  he_foes_damage_avg?: number;
  he_friends_damage_avg?: number;
  he_thrown?: number;
  molotov_thrown?: number;
  smoke_thrown?: number;
  counter_strafing_shots_all?: number;
  counter_strafing_shots_bad?: number;
  counter_strafing_shots_good?: number;
  counter_strafing_shots_good_ratio?: number;
  flashbang_hit_foe?: number;
  flashbang_leading_to_kill?: number;
  flashbang_hit_foe_avg_duration?: number;
  flashbang_hit_friend?: number;
  flashbang_thrown?: number;
  flash_assist?: number;
  spray_accuracy?: number;
  rounds_survived?: number;
  rounds_survived_percentage?: number;
  dpr?: number;
  multi1k?: number;
  multi2k?: number;
  multi3k?: number;
  multi4k?: number;
  multi5k?: number;
  total_hs_kills?: number;
  trade_kill_opportunities?: number;
  trade_kill_attempts?: number;
  trade_kills_succeed?: number;
  trade_kill_attempts_percentage?: number;
  trade_kills_success_percentage?: number;
  trade_kill_opportunities_per_round?: number;
  traded_death_opportunities?: number;
  traded_death_attempts?: number;
  traded_deaths_succeed?: number;
  traded_death_attempts_percentage?: number;
  traded_deaths_success_percentage?: number;
  traded_deaths_opportunities_per_round?: number;
};

type LeetifyMatchResponse = {
  id: string;
  finished_at?: string | null;
  data_source?: string;
  data_source_match_id?: string;
  map_name?: string;
  has_banned_player?: boolean;
  team_scores?: LeetifyTeamScore[];
  stats?: LeetifyPlayerStats[];
};

@Injectable()
export class MatchesService {
  constructor(
    private readonly leetifyService: LeetifyService,
    @InjectRepository(Match)
    private readonly matchRepository: Repository<Match>,
    @InjectRepository(MatchPlayerStats)
    private readonly matchPlayerStatsRepository: Repository<MatchPlayerStats>,
    @InjectRepository(Player)
    private readonly playerRepository: Repository<Player>,
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
  ) {}

  async previewMatch(matchId: string) {
    const matchData = (await this.leetifyService.fetchMatch(
      matchId,
    )) as LeetifyMatchResponse;
    return matchData;
  }

  async importMatch(matchId: string, eventId?: number) {
    const matchData = (await this.leetifyService.fetchMatch(
      matchId,
    )) as LeetifyMatchResponse;

    const teamScores = matchData.team_scores ?? [];
    const team2 = teamScores.find((t) => t.team_number === 2) ?? null;
    const team3 = teamScores.find((t) => t.team_number === 3) ?? null;

    const stats = matchData.stats ?? [];

    if (!stats.length) {
      return {
        ...matchData,
        savedStatsCount: 0,
        myTeamNumber: null,
        myTeamWon: null,
      };
    }

    // Récupère tous les joueurs trackés en base.
    const allPlayers = await this.playerRepository.find();
    const playersBySteam = new Map(allPlayers.map((p) => [p.steam64Id, p]));

    const trackedStats = stats.filter((s) => playersBySteam.has(s.steam64_id));

    if (!trackedStats.length) {
      // Aucun joueur tracké présent dans ce match : on enregistre quand même le match sans stats.
      const finishedAtDate = matchData.finished_at
        ? new Date(matchData.finished_at)
        : null;

      let match = await this.matchRepository.findOne({
        where: { leetifyId: matchData.id },
      });
      if (!match) {
        match = this.matchRepository.create({
          leetifyId: matchData.id,
          mapName: matchData.map_name ?? 'unknown',
          finishedAt: finishedAtDate,
          team2Score: team2?.score ?? null,
          team3Score: team3?.score ?? null,
          myTeamNumber: null,
          myTeamWon: null,
        });
        if (eventId) {
          const event = await this.eventRepository.findOne({
            where: { id: eventId },
          });
          match.event = event ?? null;
        }
        await this.matchRepository.save(match);
      }

      return {
        ...matchData,
        savedStatsCount: 0,
        myTeamNumber: null,
        myTeamWon: null,
      };
    }

    // Déterminer la team de ton équipe : on prend le premier joueur tracké.
    const myTeamNumber = trackedStats[0].initial_team_number ?? null;

    let myTeamWon: boolean | null = null;
    if (myTeamNumber === 2 && team2 && team3) {
      myTeamWon = team2.score > team3.score;
    } else if (myTeamNumber === 3 && team2 && team3) {
      myTeamWon = team3.score > team2.score;
    }

    const finishedAtDate = matchData.finished_at
      ? new Date(matchData.finished_at)
      : null;

    let match = await this.matchRepository.findOne({
      where: { leetifyId: matchData.id },
    });
    if (!match) {
      match = this.matchRepository.create({
        leetifyId: matchData.id,
        mapName: matchData.map_name ?? 'unknown',
        finishedAt: finishedAtDate,
        team2Score: team2?.score ?? null,
        team3Score: team3?.score ?? null,
        myTeamNumber,
        myTeamWon,
      });
      if (eventId) {
        const event = await this.eventRepository.findOne({
          where: { id: eventId },
        });
        match.event = event ?? null;
      }
    } else {
      match.mapName = matchData.map_name ?? match.mapName;
      match.finishedAt = finishedAtDate;
      match.team2Score = team2?.score ?? match.team2Score;
      match.team3Score = team3?.score ?? match.team3Score;
      match.myTeamNumber = myTeamNumber;
      match.myTeamWon = myTeamWon;
      if (eventId) {
        const event = await this.eventRepository.findOne({
          where: { id: eventId },
        });
        match.event = event ?? match.event ?? null;
      }
    }

    match = await this.matchRepository.save(match);

    // Supprime les anciennes stats liées à ce match (si réimport).
    await this.matchPlayerStatsRepository.delete({
      match: { id: match.id } as Match,
    });

    const statsEntities: MatchPlayerStats[] = trackedStats.map((s) => {
      const player = playersBySteam.get(s.steam64_id)!;

      const entity = this.matchPlayerStatsRepository.create({
        match,
        player,
        steam64Id: s.steam64_id,
        name: s.name,
        initialTeamNumber: s.initial_team_number,
        score: s.score,
        totalKills: s.total_kills,
        totalDeaths: s.total_deaths,
        totalAssists: s.total_assists,
        kdRatio: s.kd_ratio,
        leetifyRating: s.leetify_rating,
        ctLeetifyRating: s.ct_leetify_rating ?? null,
        tLeetifyRating: s.t_leetify_rating ?? null,
        roundsCount: s.rounds_count,
        roundsWon: s.rounds_won,
        roundsLost: s.rounds_lost,
        totalDamage: s.total_damage,
        mvps: s.mvps,
        preaim: s.preaim ?? null,
        reactionTime: s.reaction_time ?? null,
        accuracy: s.accuracy ?? null,
        accuracyEnemySpotted: s.accuracy_enemy_spotted ?? null,
        accuracyHead: s.accuracy_head ?? null,
        shotsFiredEnemySpotted: s.shots_fired_enemy_spotted ?? null,
        shotsFired: s.shots_fired ?? null,
        shotsHitEnemySpotted: s.shots_hit_enemy_spotted ?? null,
        shotsHitFriend: s.shots_hit_friend ?? null,
        shotsHitFriendHead: s.shots_hit_friend_head ?? null,
        shotsHitFoe: s.shots_hit_foe ?? null,
        shotsHitFoeHead: s.shots_hit_foe_head ?? null,
        utilityOnDeathAvg: s.utility_on_death_avg ?? null,
        heFoesDamageAvg: s.he_foes_damage_avg ?? null,
        heFriendsDamageAvg: s.he_friends_damage_avg ?? null,
        heThrown: s.he_thrown ?? null,
        molotovThrown: s.molotov_thrown ?? null,
        smokeThrown: s.smoke_thrown ?? null,
        counterStrafingShotsAll: s.counter_strafing_shots_all ?? null,
        counterStrafingShotsBad: s.counter_strafing_shots_bad ?? null,
        counterStrafingShotsGood: s.counter_strafing_shots_good ?? null,
        counterStrafingShotsGoodRatio:
          s.counter_strafing_shots_good_ratio ?? null,
        flashbangHitFoe: s.flashbang_hit_foe ?? null,
        flashbangLeadingToKill: s.flashbang_leading_to_kill ?? null,
        flashbangHitFoeAvgDuration: s.flashbang_hit_foe_avg_duration ?? null,
        flashbangHitFriend: s.flashbang_hit_friend ?? null,
        flashbangThrown: s.flashbang_thrown ?? null,
        flashAssist: s.flash_assist ?? null,
        sprayAccuracy: s.spray_accuracy ?? null,
        roundsSurvived: s.rounds_survived ?? null,
        roundsSurvivedPercentage: s.rounds_survived_percentage ?? null,
        dpr: s.dpr ?? null,
        multi1k: s.multi1k ?? null,
        multi2k: s.multi2k ?? null,
        multi3k: s.multi3k ?? null,
        multi4k: s.multi4k ?? null,
        multi5k: s.multi5k ?? null,
        totalHsKills: s.total_hs_kills ?? null,
        tradeKillOpportunities: s.trade_kill_opportunities ?? null,
        tradeKillAttempts: s.trade_kill_attempts ?? null,
        tradeKillsSucceed: s.trade_kills_succeed ?? null,
        tradeKillAttemptsPercentage: s.trade_kill_attempts_percentage ?? null,
        tradeKillsSuccessPercentage: s.trade_kills_success_percentage ?? null,
        tradeKillOpportunitiesPerRound:
          s.trade_kill_opportunities_per_round ?? null,
        tradedDeathOpportunities: s.traded_death_opportunities ?? null,
        tradedDeathAttempts: s.traded_death_attempts ?? null,
        tradedDeathsSucceed: s.traded_deaths_succeed ?? null,
        tradedDeathAttemptsPercentage:
          s.traded_death_attempts_percentage ?? null,
        tradedDeathsSuccessPercentage:
          s.traded_deaths_success_percentage ?? null,
        tradedDeathsOpportunitiesPerRound:
          s.traded_deaths_opportunities_per_round ?? null,
      });

      return entity;
    });

    await this.matchPlayerStatsRepository.save(statsEntities);

    return {
      ...matchData,
      savedStatsCount: statsEntities.length,
      myTeamNumber,
      myTeamWon,
    };
  }
}
