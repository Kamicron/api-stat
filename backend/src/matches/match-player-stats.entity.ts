import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Match } from './match.entity';
import { Player } from '../players/player.entity';

@Entity('match_player_stats')
export class MatchPlayerStats {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Match, (match) => match.playerStats, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'match_id' })
  match: Match;

  @ManyToOne(() => Player, { eager: true })
  @JoinColumn({ name: 'player_id' })
  player: Player;

  @Column({ name: 'steam64_id', type: 'varchar', length: 32 })
  steam64Id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'initial_team_number', type: 'int' })
  initialTeamNumber: number;

  @Column({ type: 'int' })
  score: number;

  @Column({ name: 'total_kills', type: 'int' })
  totalKills: number;

  @Column({ name: 'total_deaths', type: 'int' })
  totalDeaths: number;

  @Column({ name: 'total_assists', type: 'int' })
  totalAssists: number;

  @Column({ name: 'kd_ratio', type: 'float' })
  kdRatio: number;

  @Column({ name: 'leetify_rating', type: 'float' })
  leetifyRating: number;

  @Column({ name: 'ct_leetify_rating', type: 'float', nullable: true })
  ctLeetifyRating: number | null;

  @Column({ name: 't_leetify_rating', type: 'float', nullable: true })
  tLeetifyRating: number | null;

  @Column({ name: 'rounds_count', type: 'int' })
  roundsCount: number;

  @Column({ name: 'rounds_won', type: 'int' })
  roundsWon: number;

  @Column({ name: 'rounds_lost', type: 'int' })
  roundsLost: number;

  @Column({ name: 'total_damage', type: 'int' })
  totalDamage: number;

  @Column({ name: 'mvps', type: 'int' })
  mvps: number;

  @Column({ name: 'preaim', type: 'float', nullable: true })
  preaim: number | null;

  @Column({ name: 'reaction_time', type: 'float', nullable: true })
  reactionTime: number | null;

  @Column({ name: 'accuracy', type: 'float', nullable: true })
  accuracy: number | null;

  @Column({ name: 'accuracy_enemy_spotted', type: 'float', nullable: true })
  accuracyEnemySpotted: number | null;

  @Column({ name: 'accuracy_head', type: 'float', nullable: true })
  accuracyHead: number | null;

  @Column({ name: 'shots_fired_enemy_spotted', type: 'int', nullable: true })
  shotsFiredEnemySpotted: number | null;

  @Column({ name: 'shots_fired', type: 'int', nullable: true })
  shotsFired: number | null;

  @Column({ name: 'shots_hit_enemy_spotted', type: 'int', nullable: true })
  shotsHitEnemySpotted: number | null;

  @Column({ name: 'shots_hit_friend', type: 'int', nullable: true })
  shotsHitFriend: number | null;

  @Column({ name: 'shots_hit_friend_head', type: 'int', nullable: true })
  shotsHitFriendHead: number | null;

  @Column({ name: 'shots_hit_foe', type: 'int', nullable: true })
  shotsHitFoe: number | null;

  @Column({ name: 'shots_hit_foe_head', type: 'int', nullable: true })
  shotsHitFoeHead: number | null;

  @Column({ name: 'utility_on_death_avg', type: 'float', nullable: true })
  utilityOnDeathAvg: number | null;

  @Column({ name: 'he_foes_damage_avg', type: 'float', nullable: true })
  heFoesDamageAvg: number | null;

  @Column({ name: 'he_friends_damage_avg', type: 'float', nullable: true })
  heFriendsDamageAvg: number | null;

  @Column({ name: 'he_thrown', type: 'int', nullable: true })
  heThrown: number | null;

  @Column({ name: 'molotov_thrown', type: 'int', nullable: true })
  molotovThrown: number | null;

  @Column({ name: 'smoke_thrown', type: 'int', nullable: true })
  smokeThrown: number | null;

  @Column({ name: 'counter_strafing_shots_all', type: 'int', nullable: true })
  counterStrafingShotsAll: number | null;

  @Column({ name: 'counter_strafing_shots_bad', type: 'int', nullable: true })
  counterStrafingShotsBad: number | null;

  @Column({ name: 'counter_strafing_shots_good', type: 'int', nullable: true })
  counterStrafingShotsGood: number | null;

  @Column({ name: 'counter_strafing_shots_good_ratio', type: 'float', nullable: true })
  counterStrafingShotsGoodRatio: number | null;

  @Column({ name: 'flashbang_hit_foe', type: 'int', nullable: true })
  flashbangHitFoe: number | null;

  @Column({ name: 'flashbang_leading_to_kill', type: 'int', nullable: true })
  flashbangLeadingToKill: number | null;

  @Column({ name: 'flashbang_hit_foe_avg_duration', type: 'float', nullable: true })
  flashbangHitFoeAvgDuration: number | null;

  @Column({ name: 'flashbang_hit_friend', type: 'int', nullable: true })
  flashbangHitFriend: number | null;

  @Column({ name: 'flashbang_thrown', type: 'int', nullable: true })
  flashbangThrown: number | null;

  @Column({ name: 'flash_assist', type: 'int', nullable: true })
  flashAssist: number | null;

  @Column({ name: 'spray_accuracy', type: 'float', nullable: true })
  sprayAccuracy: number | null;

  @Column({ name: 'rounds_survived', type: 'int', nullable: true })
  roundsSurvived: number | null;

  @Column({ name: 'rounds_survived_percentage', type: 'float', nullable: true })
  roundsSurvivedPercentage: number | null;

  @Column({ name: 'dpr', type: 'float', nullable: true })
  dpr: number | null;

  @Column({ name: 'multi1k', type: 'int', nullable: true })
  multi1k: number | null;

  @Column({ name: 'multi2k', type: 'int', nullable: true })
  multi2k: number | null;

  @Column({ name: 'multi3k', type: 'int', nullable: true })
  multi3k: number | null;

  @Column({ name: 'multi4k', type: 'int', nullable: true })
  multi4k: number | null;

  @Column({ name: 'multi5k', type: 'int', nullable: true })
  multi5k: number | null;

  @Column({ name: 'total_hs_kills', type: 'int', nullable: true })
  totalHsKills: number | null;

  @Column({ name: 'trade_kill_opportunities', type: 'int', nullable: true })
  tradeKillOpportunities: number | null;

  @Column({ name: 'trade_kill_attempts', type: 'int', nullable: true })
  tradeKillAttempts: number | null;

  @Column({ name: 'trade_kills_succeed', type: 'int', nullable: true })
  tradeKillsSucceed: number | null;

  @Column({ name: 'trade_kill_attempts_percentage', type: 'float', nullable: true })
  tradeKillAttemptsPercentage: number | null;

  @Column({ name: 'trade_kills_success_percentage', type: 'float', nullable: true })
  tradeKillsSuccessPercentage: number | null;

  @Column({ name: 'trade_kill_opportunities_per_round', type: 'float', nullable: true })
  tradeKillOpportunitiesPerRound: number | null;

  @Column({ name: 'traded_death_opportunities', type: 'int', nullable: true })
  tradedDeathOpportunities: number | null;

  @Column({ name: 'traded_death_attempts', type: 'int', nullable: true })
  tradedDeathAttempts: number | null;

  @Column({ name: 'traded_deaths_succeed', type: 'int', nullable: true })
  tradedDeathsSucceed: number | null;

  @Column({ name: 'traded_death_attempts_percentage', type: 'float', nullable: true })
  tradedDeathAttemptsPercentage: number | null;

  @Column({ name: 'traded_deaths_success_percentage', type: 'float', nullable: true })
  tradedDeathsSuccessPercentage: number | null;

  @Column({ name: 'traded_deaths_opportunities_per_round', type: 'float', nullable: true })
  tradedDeathsOpportunitiesPerRound: number | null;
}
