import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { MatchPlayerStats } from './match-player-stats.entity';
import { Event } from '../events/event.entity';

@Entity('matches')
export class Match {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'leetify_id', type: 'varchar', length: 64, unique: true })
  leetifyId: string;

  @Column({ name: 'map_name', type: 'varchar', length: 64 })
  mapName: string;

  @Column({ name: 'finished_at', type: 'datetime', nullable: true })
  finishedAt: Date | null;

  @Column({ name: 'team2_score', type: 'int', nullable: true })
  team2Score: number | null;

  @Column({ name: 'team3_score', type: 'int', nullable: true })
  team3Score: number | null;

  @Column({ name: 'my_team_number', type: 'int', nullable: true })
  myTeamNumber: number | null;

  @Column({ name: 'my_team_won', type: 'boolean', nullable: true })
  myTeamWon: boolean | null;

  @OneToMany(() => MatchPlayerStats, (stats) => stats.match)
  playerStats: MatchPlayerStats[];

  @ManyToOne(() => Event, (event) => event.matches, { nullable: true })
  @JoinColumn({ name: 'event_id' })
  event: Event | null;
}
