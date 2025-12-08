<template>
  <div class="event-page">
    <main class="event-page__main">
      <header class="event-page__header">
        <div class="event-page__header-left">
          <h1 class="event-page__title">{{ event?.name || 'Événement' }}</h1>
          <p v-if="event" class="event-page__slug">Slug : {{ event.slug }}</p>
        </div>
        <NuxtLink to="/" class="event-page__back-link">
          ← Retour aux événements
        </NuxtLink>
      </header>

      <section v-if="pending" class="event-page__loading">
        Chargement des données de l'événement...
      </section>

      <section v-else-if="!event" class="event-page__error">
        Événement introuvable.
      </section>

      <section v-else class="event-page__content">
        <div class="event-page__bento">
          <div class="event-page__bento-card event-page__bento-card--winrate">
            <p class="event-page__bento-label">Winrate</p>
            <p class="event-page__bento-value">{{ overview.winrate.toFixed(1) }}%</p>
            <p class="event-page__bento-sub">{{ overview.wins }} victoires / {{ overview.played }} matchs</p>
          </div>

          <div class="event-page__bento-card">
            <p class="event-page__bento-label">Kills de l'équipe suivie</p>
            <p class="event-page__bento-value">{{ overview.totalTeamKills }}</p>
            <p class="event-page__bento-sub">{{ overview.avgTeamKillsPerMatch.toFixed(1) }} par match en moyenne</p>
          </div>

          <div class="event-page__bento-card">
            <p class="event-page__bento-label">Matchs importés</p>
            <p class="event-page__bento-value">{{ overview.totalMatches }}</p>
            <p class="event-page__bento-sub">{{ overview.totalRounds }} manches jouées</p>
          </div>
        </div>

        <div class="event-page__bento event-page__bento--secondary">
          <div class="event-page__bento-card">
            <p class="event-page__bento-label">Balles tirées (équipe suivie)</p>
            <p class="event-page__bento-value">{{ funStats.totalShots }}</p>
            <p class="event-page__bento-sub">
              {{ funStats.shotsPerKill.toFixed(1) }} balles par kill en moyenne
            </p>
          </div>

          <div class="event-page__bento-card">
            <p class="event-page__bento-label">Team hits</p>
            <p class="event-page__bento-value">{{ funStats.friendlyHits }}</p>
            <p class="event-page__bento-sub">
              {{ funStats.friendlyHeadshots }} HS sur des mates 😬
            </p>
          </div>

          <div class="event-page__bento-card">
            <p class="event-page__bento-label">Utilitaires</p>
            <p class="event-page__bento-value">{{ funStats.totalNades }}</p>
            <p class="event-page__bento-sub">
              {{ funStats.totalFlashes }} flashes, {{ funStats.totalHe }} HE, {{ funStats.totalMolotovs }} molos
            </p>
          </div>
        </div>

        <div class="event-page__bento event-page__bento--secondary">
          <div class="event-page__bento-card">
            <p class="event-page__bento-label">Headshot % (équipe suivie)</p>
            <p class="event-page__bento-value">{{ advancedStats.hsPercent.toFixed(1) }}%</p>
            <p class="event-page__bento-sub">
              {{ advancedStats.totalHeadshotKills }} HS sur {{ overview.totalTeamKills }} kills
            </p>
          </div>

          <div class="event-page__bento-card">
            <p class="event-page__bento-label">Multi-kills</p>
            <p class="event-page__bento-value">{{ advancedStats.totalMultiKills }}</p>
            <p class="event-page__bento-sub">
              {{ advancedStats.multi2k }} 2K · {{ advancedStats.multi3k }} 3K · {{ advancedStats.multi4k }} 4K · {{
                advancedStats.multi5k }} 5K
            </p>
          </div>

          <div class="event-page__bento-card">
            <p class="event-page__bento-label">Rounds survécus</p>
            <p class="event-page__bento-value">{{ advancedStats.roundsSurvived }}</p>
            <p class="event-page__bento-sub">
              {{ advancedStats.roundsSurvivedPercent.toFixed(1) }}% des rounds joués
            </p>
          </div>
        </div>

        <section class="event-page__players">
          <h2 class="event-page__section-title">Top 5 joueurs</h2>
          <div class="event-page__players-grid">
            <NuxtLink v-for="p in leaderboards.topByRating" :key="p.key" :to="playerLink(p.key)"
              class="event-page__player-card">
              <div class="event-page__player-header">
                <p class="event-page__player-name" :title="p.name">{{ p.name }}</p>
                <p class="event-page__player-rating-label">Rating 2.0</p>
              </div>
              <p class="event-page__player-rating">{{ p.rating2.toFixed(2) }}</p>
              <div class="event-page__player-bar">
                <div class="event-page__player-bar-fill"
                  :style="{ width: Math.min(100, Math.max(0, (p.rating2 / 2) * 100)).toFixed(0) + '%' }" />
              </div>
              <dl class="event-page__player-meta">
                <div>
                  <dt>K/D</dt>
                  <dd>{{ p.kd.toFixed(2) }}</dd>
                </div>
                <div>
                  <dt>KPR</dt>
                  <dd>{{ p.kpr.toFixed(2) }}</dd>
                </div>
                <div>
                  <dt>DPR</dt>
                  <dd>{{ p.dpr.toFixed(2) }}</dd>
                </div>
              </dl>
            </NuxtLink>
          </div>
        </section>

        <section class="event-page__leaderboards">
          <h2 class="event-page__section-title">Classement</h2>
          <div class="event-page__leaderboards-grid">
            <div class="event-page__leaderboard-card">
              <h3 class="event-page__leaderboard-title">Meilleurs K/D</h3>
              <table class="event-page__leaderboard-table">
                <thead>
                  <tr>
                    <th
                      class="event-page__leaderboard-cell event-page__leaderboard-cell--head event-page__leaderboard-cell--left">
                      Joueur</th>
                    <th class="event-page__leaderboard-cell event-page__leaderboard-cell--head">K/D</th>
                    <th class="event-page__leaderboard-cell event-page__leaderboard-cell--head">K / match</th>
                    <th class="event-page__leaderboard-cell event-page__leaderboard-cell--head">D / match</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in leaderboards.topByKd" :key="p.key">
                    <td class="event-page__leaderboard-cell event-page__leaderboard-cell--left" :title="p.name">{{
                      p.name }}</td>
                    <td class="event-page__leaderboard-cell">{{ p.kd.toFixed(2) }}</td>
                    <td class="event-page__leaderboard-cell">{{ p.avgKills.toFixed(1) }}</td>
                    <td class="event-page__leaderboard-cell">{{ p.avgDeaths.toFixed(1) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="event-page__leaderboard-card">
              <h3 class="event-page__leaderboard-title">Plus de kills</h3>
              <table class="event-page__leaderboard-table">
                <thead>
                  <tr>
                    <th
                      class="event-page__leaderboard-cell event-page__leaderboard-cell--head event-page__leaderboard-cell--left">
                      Joueur</th>
                    <th class="event-page__leaderboard-cell event-page__leaderboard-cell--head">Kills</th>
                    <th class="event-page__leaderboard-cell event-page__leaderboard-cell--head">K / match</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in leaderboards.topByKills" :key="p.key">
                    <td class="event-page__leaderboard-cell event-page__leaderboard-cell--left" :title="p.name">{{
                      p.name }}</td>
                    <td class="event-page__leaderboard-cell">{{ p.totalKills }}</td>
                    <td class="event-page__leaderboard-cell">{{ p.avgKills.toFixed(1) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="event-page__leaderboard-card">
              <h3 class="event-page__leaderboard-title">Rois de l'uti</h3>
              <table class="event-page__leaderboard-table">
                <thead>
                  <tr>
                    <th
                      class="event-page__leaderboard-cell event-page__leaderboard-cell--head event-page__leaderboard-cell--left">
                      Joueur</th>
                    <th class="event-page__leaderboard-cell event-page__leaderboard-cell--head">Stuffs</th>
                    <th class="event-page__leaderboard-cell event-page__leaderboard-cell--head">Stuffs / match</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in leaderboards.topByNades" :key="p.key">
                    <td class="event-page__leaderboard-cell event-page__leaderboard-cell--left" :title="p.name">{{
                      p.name }}</td>
                    <td class="event-page__leaderboard-cell">{{ p.totalNades }}</td>
                    <td class="event-page__leaderboard-cell">{{ (p.totalNades / (p.matches || 1)).toFixed(1) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section class="event-page__matches">
          <h2 class="event-page__section-title">Matchs</h2>
          <div v-if="!event.matches.length" class="event-page__empty">
            Aucun match importé pour cet événement pour l'instant.
          </div>
          <div v-else class="event-page__matches-list">
            <article v-for="match in event.matches" :key="match.id" class="event-page__match-card">
              <div class="event-page__match-header">
                <div class="event-page__match-main">
                  <div class="event-page__match-id">Leetify ID : {{ match.leetifyId }}</div>
                  <div class="event-page__match-map">Map : {{ match.mapName }}</div>
                  <div class="event-page__match-score">
                    Score : {{ match.team2Score ?? '-' }} - {{ match.team3Score ?? '-' }}
                  </div>
                </div>
                <div class="event-page__match-meta">
                  <div v-if="match.finishedAt" class="event-page__match-date">
                    {{ formatDate(match.finishedAt) }}
                  </div>
                  <div v-if="match.myTeamNumber" class="event-page__match-result">
                    <span :class="[
                      'event-page__match-result-pill',
                      match.myTeamWon ? 'event-page__match-result-pill--win' : 'event-page__match-result-pill--loss',
                    ]">
                      {{ match.myTeamWon ? 'Victoire' : 'Défaite' }} (équipe {{ match.myTeamNumber }})
                    </span>
                  </div>
                </div>
              </div>

              <details class="event-page__match-details">
                <summary class="event-page__match-details-summary">
                  Voir les stats joueurs ({{ match.playerStats.length }})
                </summary>
                <div class="event-page__match-details-grid">
                  <div class="event-page__team-block">
                    <h3 class="event-page__team-title">Équipe 2</h3>
                    <table class="event-page__stats-table">
                      <thead>
                        <tr>
                          <th class="event-page__stats-cell event-page__stats-cell--head event-page__stats-cell--left">
                            Joueur</th>
                          <th class="event-page__stats-cell event-page__stats-cell--head">K</th>
                          <th class="event-page__stats-cell event-page__stats-cell--head">D</th>
                          <th class="event-page__stats-cell event-page__stats-cell--head">A</th>
                          <th class="event-page__stats-cell event-page__stats-cell--head">K/D</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="p in match.playerStats.filter((ps) => ps.initialTeamNumber === 2)" :key="p.id">
                          <td class="event-page__stats-cell event-page__stats-cell--left" :title="p.name">{{ p.name }}
                          </td>
                          <td class="event-page__stats-cell">{{ p.totalKills }}</td>
                          <td class="event-page__stats-cell">{{ p.totalDeaths }}</td>
                          <td class="event-page__stats-cell">{{ p.totalAssists }}</td>
                          <td class="event-page__stats-cell">{{ formatKd(p.kdRatio) }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div class="event-page__team-block">
                    <h3 class="event-page__team-title">Équipe 3</h3>
                    <table class="event-page__stats-table">
                      <thead>
                        <tr>
                          <th class="event-page__stats-cell event-page__stats-cell--head event-page__stats-cell--left">
                            Joueur</th>
                          <th class="event-page__stats-cell event-page__stats-cell--head">K</th>
                          <th class="event-page__stats-cell event-page__stats-cell--head">D</th>
                          <th class="event-page__stats-cell event-page__stats-cell--head">A</th>
                          <th class="event-page__stats-cell event-page__stats-cell--head">K/D</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="p in match.playerStats.filter((ps) => ps.initialTeamNumber === 3)" :key="p.id">
                          <td class="event-page__stats-cell event-page__stats-cell--left" :title="p.name">{{ p.name }}
                          </td>
                          <td class="event-page__stats-cell">{{ p.totalKills }}</td>
                          <td class="event-page__stats-cell">{{ p.totalDeaths }}</td>
                          <td class="event-page__stats-cell">{{ p.totalAssists }}</td>
                          <td class="event-page__stats-cell">{{ formatKd(p.kdRatio) }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </details>
            </article>
          </div>
        </section>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
const API_BASE = 'http://localhost:5001';
const route = useRoute();

const slug = computed(() => route.params.slug as string);

type MatchPlayerStats = {
  id: number;
  name: string;
  steam64Id?: string;
  initialTeamNumber: number;
  totalKills: number;
  totalDeaths: number;
  totalAssists: number;
  kdRatio: number;
  shotsFired?: number;
  shotsFiredEnemySpotted?: number;
  shotsHitFriend?: number;
  shotsHitFriendHead?: number;
  flashbangHitFriend?: number;
  flashbangHitFoe?: number;
  flashbangThrown?: number;
  heThrown?: number;
  molotovThrown?: number;
  smokeThrown?: number;
  totalHsKills?: number;
  multi1k?: number;
  multi2k?: number;
  multi3k?: number;
  multi4k?: number;
  multi5k?: number;
  roundsSurvived?: number;
  roundsSurvivedPercentage?: number;
  flashbangLeadingToKill?: number;
  tradeKillsSucceed?: number;
  tradedDeathsSucceed?: number;
};

type MatchSummary = {
  id: number;
  leetifyId: string;
  mapName: string;
  finishedAt: string | null;
  team2Score: number | null;
  team3Score: number | null;
  myTeamNumber: number | null;
  myTeamWon: boolean | null;
  playerStats: MatchPlayerStats[];
};

type EventWithMatches = {
  id: number;
  name: string;
  slug: string;
  matches: MatchSummary[];
};

type PlayerAggregate = {
  key: string;
  name: string;
  totalKills: number;
  totalDeaths: number;
  totalAssists: number;
  // moyennes par match
  avgKills: number;
  avgDeaths: number;
  kd: number; // moyenne des kdRatio par match
  matches: number;
  kpr: number; // kills par round
  dpr: number; // deaths par round
  rating2: number; // rating HLTV 2.0 approx
  totalDamage: number;
  rounds: number;
  roundsSurvived: number;
  tradedDeathsSucceed: number;
  totalFlashes: number;
  totalHe: number;
  totalMolotovs: number;
  totalSmokes: number;
  totalNades: number;
};

const { data, pending } = await useAsyncData<EventWithMatches | null>(
  () => `event-${slug.value}`,
  async () => {
    try {
      const raw = await $fetch<any>(API_BASE + `/admin/events/${slug.value}`);
      if (!raw) return null;
      return raw as EventWithMatches;
    } catch {
      return null;
    }
  },
);

const event = computed(() => data.value);

const overview = computed(() => {
  const ev = event.value;
  if (!ev) {
    return {
      totalMatches: 0,
      wins: 0,
      played: 0,
      winrate: 0,
      totalTeamKills: 0,
      avgTeamKillsPerMatch: 0,
      totalRounds: 0,
    };
  }

  const matches = ev.matches;
  const totalMatches = matches.length;
  const playedWithTeam = matches.filter((m) => m.myTeamNumber !== null);
  const played = playedWithTeam.length;
  const wins = playedWithTeam.filter((m) => m.myTeamWon === true).length;
  const winrate = played ? (wins / played) * 100 : 0;

  let totalTeamKills = 0;
  let totalRounds = 0;

  for (const match of matches) {
    const rounds =
      (typeof match.team2Score === 'number' ? match.team2Score : 0) +
      (typeof match.team3Score === 'number' ? match.team3Score : 0);
    totalRounds += rounds;

    if (match.myTeamNumber) {
      for (const p of match.playerStats) {
        if (p.initialTeamNumber === match.myTeamNumber) {
          totalTeamKills += p.totalKills;
        }
      }
    }
  }

  const avgTeamKillsPerMatch = totalMatches ? totalTeamKills / totalMatches : 0;

  return {
    totalMatches,
    wins,
    played,
    winrate,
    totalTeamKills,
    avgTeamKillsPerMatch,
    totalRounds,
  };
});

const funStats = computed(() => {
  const ev = event.value;
  if (!ev) {
    return {
      totalShots: 0,
      shotsPerKill: 0,
      friendlyHits: 0,
      friendlyHeadshots: 0,
      totalFlashes: 0,
      totalHe: 0,
      totalMolotovs: 0,
      totalSmokes: 0,
      totalNades: 0,
    };
  }

  let totalShots = 0;
  let friendlyHits = 0;
  let friendlyHeadshots = 0;
  let totalFlashes = 0;
  let totalHe = 0;
  let totalMolotovs = 0;
  let totalSmokes = 0;

  for (const match of ev.matches) {
    if (!match.myTeamNumber) continue;

    for (const p of match.playerStats) {
      if (p.initialTeamNumber !== match.myTeamNumber) continue;

      totalShots += p.shotsFired ?? 0;
      friendlyHits += p.shotsHitFriend ?? 0;
      friendlyHeadshots += p.shotsHitFriendHead ?? 0;
      totalFlashes += p.flashbangThrown ?? 0;
      totalHe += p.heThrown ?? 0;
      totalMolotovs += p.molotovThrown ?? 0;
      totalSmokes += p.smokeThrown ?? 0;
    }
  }

  const totalKills = overview.value.totalTeamKills;
  const shotsPerKill = totalKills ? totalShots / totalKills : 0;
  const totalNades = totalFlashes + totalHe + totalMolotovs + totalSmokes;

  return {
    totalShots,
    shotsPerKill,
    friendlyHits,
    friendlyHeadshots,
    totalFlashes,
    totalHe,
    totalMolotovs,
    totalSmokes,
    totalNades,
  };
});

const advancedStats = computed(() => {
  const ev = event.value;
  if (!ev) {
    return {
      totalHeadshotKills: 0,
      hsPercent: 0,
      multi1k: 0,
      multi2k: 0,
      multi3k: 0,
      multi4k: 0,
      multi5k: 0,
      totalMultiKills: 0,
      roundsSurvived: 0,
      roundsSurvivedPercent: 0,
      flashesLeadingToKill: 0,
      tradeKills: 0,
      tradedDeaths: 0,
    };
  }

  let totalHeadshotKills = 0;
  let multi1k = 0;
  let multi2k = 0;
  let multi3k = 0;
  let multi4k = 0;
  let multi5k = 0;
  let roundsSurvived = 0;
  let totalRoundsForTeam = 0;
  let flashesLeadingToKill = 0;
  let tradeKills = 0;
  let tradedDeaths = 0;

  for (const match of ev.matches) {
    if (!match.myTeamNumber) continue;

    const rounds =
      (typeof match.team2Score === 'number' ? match.team2Score : 0) +
      (typeof match.team3Score === 'number' ? match.team3Score : 0);
    totalRoundsForTeam += rounds;

    for (const p of match.playerStats) {
      if (p.initialTeamNumber !== match.myTeamNumber) continue;

      totalHeadshotKills += p.totalHsKills ?? 0;
      multi1k += p.multi1k ?? 0;
      multi2k += p.multi2k ?? 0;
      multi3k += p.multi3k ?? 0;
      multi4k += p.multi4k ?? 0;
      multi5k += p.multi5k ?? 0;
      roundsSurvived += p.roundsSurvived ?? 0;
      flashesLeadingToKill += p.flashbangLeadingToKill ?? 0;
      tradeKills += p.tradeKillsSucceed ?? 0;
      tradedDeaths += p.tradedDeathsSucceed ?? 0;
    }
  }

  const totalKills = overview.value.totalTeamKills;
  const hsPercent = totalKills ? (totalHeadshotKills / totalKills) * 100 : 0;
  const roundsSurvivedPercent = totalRoundsForTeam ? (roundsSurvived / totalRoundsForTeam) * 100 : 0;
  const totalMultiKills = multi2k + multi3k + multi4k + multi5k;

  return {
    totalHeadshotKills,
    hsPercent,
    multi1k,
    multi2k,
    multi3k,
    multi4k,
    multi5k,
    totalMultiKills,
    roundsSurvived,
    roundsSurvivedPercent,
    flashesLeadingToKill,
    tradeKills,
    tradedDeaths,
  };
});

const leaderboards = computed(() => {
  const ev = event.value;
  if (!ev) {
    return {
      topByKd: [] as PlayerAggregate[],
      topByKills: [] as PlayerAggregate[],
      topByNades: [] as PlayerAggregate[],
      topByRating: [] as PlayerAggregate[],
    };
  }

  const byPlayer = new Map<string, PlayerAggregate>();

  for (const match of ev.matches) {
    if (!match.myTeamNumber) continue;

    for (const p of match.playerStats) {
      if (p.initialTeamNumber !== match.myTeamNumber) continue;

      // on regroupe par joueur (steam64Id si dispo, sinon name)
      const key = p.steam64Id ?? p.name;
      const existing = byPlayer.get(key) || {
        key,
        name: p.name,
        totalKills: 0,
        totalDeaths: 0,
        totalAssists: 0,
        avgKills: 0,
        avgDeaths: 0,
        kd: 0,
        matches: 0,
        totalFlashes: 0,
        totalHe: 0,
        totalMolotovs: 0,
        totalSmokes: 0,
        totalNades: 0,
        totalDamage: 0,
        rounds: 0,
        roundsSurvived: 0,
        tradedDeathsSucceed: 0,
      } as PlayerAggregate;

      existing.totalKills += p.totalKills;
      existing.totalDeaths += p.totalDeaths;
      existing.totalAssists += p.totalAssists;
      existing.matches += 1;
      existing.totalDamage += p.totalDamage ?? 0;
      existing.rounds += p.roundsCount ?? 0;
      existing.roundsSurvived += p.roundsSurvived ?? 0;
      existing.tradedDeathsSucceed += p.tradedDeathsSucceed ?? 0;
      // on additionne les kdRatio par match, on divisera à la fin
      existing.kd += p.kdRatio ?? 0;
      existing.totalFlashes += p.flashbangThrown ?? 0;
      existing.totalHe += p.heThrown ?? 0;
      existing.totalMolotovs += p.molotovThrown ?? 0;
      existing.totalSmokes += p.smokeThrown ?? 0;
      existing.totalNades = existing.totalFlashes + existing.totalHe + existing.totalMolotovs + existing.totalSmokes;

      byPlayer.set(key, existing);
    }
  }

  const totalRoundsAllMatches = event.value.matches.reduce((acc, match) => {
    const rounds =
      (typeof match.team2Score === 'number' ? match.team2Score : 0) +
      (typeof match.team3Score === 'number' ? match.team3Score : 0);
    return acc + rounds;
  }, 0);

  const players = Array.from(byPlayer.values()).map((p) => {
    const matches = p.matches || 1;
    const rounds = p.rounds || totalRoundsAllMatches || 1;

    const { rating2, kpr, dpr } = computeHltvRating2({
      kills: p.totalKills,
      deaths: p.totalDeaths,
      assists: p.totalAssists,
      rounds,
      totalDamage: p.totalDamage ?? 0,
      roundsSurvived: p.roundsSurvived ?? 0,
      tradedDeathsSucceed: p.tradedDeathsSucceed ?? 0,
    });

    return {
      ...p,
      // moyenne de kdRatio sur les matchs joués
      kd: p.matches ? p.kd / p.matches : 0,
      avgKills: p.totalKills / matches,
      avgDeaths: p.totalDeaths / matches,
      kpr,
      dpr,
      rating2,
    } as PlayerAggregate;
  });

  const topByKd = players
    .filter((p) => p.totalKills > 0)
    .sort((a, b) => b.kd - a.kd)
    .slice(0, 5);

  const topByKills = [...players]
    .sort((a, b) => b.totalKills - a.totalKills)
    .slice(0, 5);

  const topByNades = [...players]
    .filter((p) => p.totalNades > 0)
    .sort((a, b) => b.totalNades - a.totalNades)
    .slice(0, 5);

  const topByRating = [...players]
    .filter((p) => p.totalKills > 0)
    .sort((a, b) => b.rating2 - a.rating2)
    .slice(0, 5);

  return {
    topByKd,
    topByKills,
    topByNades,
    topByRating,
  };
});

function formatDate(value: string | null) {
  if (!value) return '';
  const d = new Date(value);
  return d.toLocaleString();
}

function formatKd(kd: number) {
  if (!kd && kd !== 0) return '';
  return kd.toFixed(2);
}

function playerLink(key: string) {
  return `/players/${encodeURIComponent(key)}?event=${encodeURIComponent(slug.value)}`;
}
</script>

<style scoped lang="scss">
@use '~/assets/styles/variables' as *;

.event-page {
  min-height: 100vh;
  background-color: $color-bg;
  color: $color-text;

  &__main {
    max-width: 1120px;
    margin: 0 auto;
    padding: $spacing-2xl $spacing-lg;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: $spacing-lg;
    margin-bottom: $spacing-xl;
  }

  &__header-left {
    display: flex;
    flex-direction: column;
    gap: $spacing-xs;
  }

  &__title {
    font-size: $font-size-xl;
    font-weight: 600;
  }

  &__slug {
    font-size: $font-size-sm;
    color: $color-text-soft;
  }

  &__back-link {
    font-size: $font-size-xs;
    padding: $spacing-sm $spacing-md;
    border-radius: $radius-md;
    background-color: $color-surface;
    border: 1px solid $color-border;
    color: $color-text;
    text-decoration: none;
  }

  &__loading,
  &__error,
  &__empty {
    font-size: $font-size-sm;
    color: $color-text-soft;
  }

  &__error {
    color: $color-danger;
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: $spacing-xl;
  }

  &__bento {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: $spacing-lg;
  }

  &__bento-card {
    border-radius: $radius-lg;
    padding: $spacing-lg;
    background-color: $color-surface;
    border: 1px solid $color-border-soft;
    box-shadow: 0 18px 40px rgba(15, 23, 42, 0.6);
  }

  &__bento-card--winrate {
    background: linear-gradient(135deg, $color-accent-soft, $color-surface);
  }

  &__bento-label {
    font-size: $font-size-xs;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: $color-text-soft;
    margin-bottom: $spacing-xs;
  }

  &__bento-value {
    font-size: 26px;
    font-weight: 600;
    margin-bottom: $spacing-xs;
  }

  &__bento-sub {
    font-size: $font-size-xs;
    color: $color-text-soft;
  }

  &__matches {
    display: flex;
    flex-direction: column;
    gap: $spacing-md;
  }

  &__section-title {
    font-size: $font-size-sm;
    font-weight: 600;
  }

  &__matches-list {
    display: flex;
    flex-direction: column;
    gap: $spacing-md;
  }

  &__match-card {
    border-radius: $radius-md;
    padding: $spacing-md;
    background-color: $color-surface;
    border: 1px solid $color-border;
  }

  &__match-header {
    display: flex;
    justify-content: space-between;
    gap: $spacing-md;
    margin-bottom: $spacing-sm;
  }

  &__match-main {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: $font-size-xs;
  }

  &__match-id {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
    color: $color-text-soft;
  }

  &__match-map,
  &__match-score {
    font-size: $font-size-sm;
  }

  &__match-meta {
    text-align: right;
    font-size: $font-size-xs;
    color: $color-text-soft;
    display: flex;
    flex-direction: column;
    gap: $spacing-xs;
  }

  &__match-result-pill {
    display: inline-flex;
    align-items: center;
    border-radius: $radius-pill;
    padding: 2px 8px;
    font-size: 10px;
    border: 1px solid $color-border;
  }

  &__match-result-pill--win {
    background-color: $color-accent-soft;
    color: $color-accent;
  }

  &__match-result-pill--loss {
    background-color: rgba(248, 113, 113, 0.08);
    color: $color-danger;
  }

  &__match-details {
    font-size: $font-size-xs;
    color: $color-text;
    margin-top: $spacing-sm;
  }

  &__match-details-summary {
    cursor: pointer;
    color: $color-text-soft;
  }

  &__match-details-grid {
    margin-top: $spacing-sm;
    display: grid;
    grid-template-columns: 1fr;
    gap: $spacing-md;

    @media (min-width: 768px) {
      grid-template-columns: 1fr 1fr;
    }
  }

  &__team-block {}

  &__team-title {
    font-size: $font-size-xs;
    font-weight: 600;
    margin-bottom: $spacing-xs;
  }

  &__stats-table {
    width: 100%;
    border-collapse: collapse;
  }

  &__stats-cell {
    border: 1px solid $color-border;
    padding: 4px 6px;
    text-align: right;
    font-size: $font-size-xs;
  }

  &__stats-cell--head {
    background-color: $color-surface-alt;
    font-weight: 500;
  }

  &__stats-cell--left {
    text-align: left;
  }

  &__players {
    display: flex;
    flex-direction: column;
    gap: $spacing-md;
  }

  &__players-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: $spacing-md;

    @media (min-width: 1200px) {
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }
  }

  &__player-card {
    border-radius: $radius-lg;
    padding: $spacing-md;
    background: linear-gradient(135deg, rgba(34, 197, 94, 0.12), $color-surface);
    border: 1px solid $color-border;
    text-decoration: none;
    display: flex;
    flex-direction: column;
    gap: $spacing-sm;
  }

  &__player-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }

  &__player-name {
    font-size: $font-size-sm;
    font-weight: 600;
    max-width: 150px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__player-rating-label {
    font-size: $font-size-xs;
    color: $color-text-soft;
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }

  &__player-rating {
    font-size: 24px;
    font-weight: 600;
  }

  &__player-bar {
    width: 100%;
    height: 4px;
    border-radius: $radius-pill;
    background-color: $color-surface-alt;
    overflow: hidden;
  }

  &__player-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, $color-accent-soft, $color-accent);
  }

  &__player-meta {
    display: flex;
    justify-content: space-between;
    gap: $spacing-sm;
    font-size: $font-size-xs;
    color: $color-text-soft;

    dt {
      margin-bottom: 2px;
    }

    dd {
      font-weight: 500;
      color: $color-text;
    }
  }

  &__leaderboards {
    display: flex;
    flex-direction: column;
    gap: $spacing-md;
  }

  &__leaderboards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: $spacing-md;
  }

  &__leaderboard-card {
    border-radius: $radius-md;
    padding: $spacing-md;
    background-color: $color-surface;
    border: 1px solid $color-border;
  }

  &__leaderboard-title {
    font-size: $font-size-sm;
    font-weight: 600;
    margin-bottom: $spacing-sm;
  }

  &__leaderboard-table {
    width: 100%;
    border-collapse: collapse;
  }

  &__leaderboard-cell {
    border-bottom: 1px solid $color-border;
    padding: 4px 8px;
    text-align: right;
    font-size: $font-size-xs;
  }

  &__leaderboard-cell--head {
    background-color: $color-surface-alt;
    font-weight: 500;
  }

  &__leaderboard-cell--left {
    text-align: left;
  }
}
</style>
