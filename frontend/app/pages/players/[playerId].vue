<template>
  <div class="event-player">
    <main class="event-player__main" v-if="player">
      <NuxtLink :to="eventSlug ? `/events/${eventSlug}` : '/'" class="event-player__back">
        ← Retour à l'événement
      </NuxtLink>

      <header class="event-player__header">
        <div class="event-player__identity">
          <div class="event-player__avatar">{{ initials }}</div>
          <div>
            <h1 class="event-player__name">{{ player.name }}</h1>
            <p class="event-player__subtitle">Stats sur l'événement {{ eventName }}</p>
          </div>
        </div>
        <div class="event-player__rating-block">
          <p class="event-player__rating-label">Rating 2.0</p>
          <p class="event-player__rating-value">{{ rating2.toFixed(2) }}</p>
          <div class="event-player__rating-bar">
            <div class="event-player__rating-bar-fill"
              :style="{ width: Math.min(100, Math.max(0, (rating2 / 2) * 100)).toFixed(0) + '%' }" />
          </div>
          <div class="event-player__rating-meta">
            <div>
              <span class="event-player__rating-meta-label">KPR</span>
              <span class="event-player__rating-meta-value">{{ kpr.toFixed(2) }}</span>
            </div>
            <div>
              <span class="event-player__rating-meta-label">DPR</span>
              <span class="event-player__rating-meta-value">{{ dpr.toFixed(2) }}</span>
            </div>
            <div>
              <span class="event-player__rating-meta-label">K/D</span>
              <span class="event-player__rating-meta-value">{{ kd.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </header>

      <section class="event-player__skills">
        <div class="event-player__skill-card">
          <div class="event-player__skill-header">
            <span>Firepower</span>
            <span>{{ firepowerScore }}/100</span>
          </div>
          <div class="event-player__skill-bar">
            <div class="event-player__skill-bar-fill" :style="{ width: firepowerScore + '%' }" />
          </div>
        </div>

        <div class="event-player__skill-card">
          <div class="event-player__skill-header">
            <span>Trading</span>
            <span>{{ tradingScore }}/100</span>
          </div>
          <div class="event-player__skill-bar">
            <div class="event-player__skill-bar-fill" :style="{ width: tradingScore + '%' }" />
          </div>
        </div>

        <div class="event-player__skill-card">
          <div class="event-player__skill-header">
            <span>Utility</span>
            <span>{{ utilityScore }}/100</span>
          </div>
          <div class="event-player__skill-bar">
            <div class="event-player__skill-bar-fill" :style="{ width: utilityScore + '%' }" />
          </div>
        </div>

        <div class="event-player__skill-card">
          <div class="event-player__skill-header">
            <span>Clutching</span>
            <span>{{ clutchScore }}/100</span>
          </div>
          <div class="event-player__skill-bar">
            <div class="event-player__skill-bar-fill" :style="{ width: clutchScore + '%' }" />
          </div>
        </div>
      </section>

      <section class="event-player__stats">
        <div class="event-player__stats-column">
          <h2 class="event-player__stats-title">Général</h2>
          <dl class="event-player__stats-list">
            <div>
              <dt>Rounds joués</dt>
              <dd>{{ roundsPlayed }}</dd>
            </div>
            <div>
              <dt>Total kills</dt>
              <dd>{{ totalKills }}</dd>
            </div>
            <div>
              <dt>Total deaths</dt>
              <dd>{{ totalDeaths }}</dd>
            </div>
            <div>
              <dt>Kills / round</dt>
              <dd>{{ kpr.toFixed(2) }}</dd>
            </div>
            <div>
              <dt>Deaths / round</dt>
              <dd>{{ dpr.toFixed(2) }}</dd>
            </div>
            <div>
              <dt>Assists / round</dt>
              <dd>{{ apr.toFixed(2) }}</dd>
            </div>
          </dl>
        </div>

        <div class="event-player__stats-column">
          <h2 class="event-player__stats-title">Utilitaires &amp; impact</h2>
          <dl class="event-player__stats-list">
            <div>
              <dt>Stuffs / round</dt>
              <dd>{{ nadesPerRound.toFixed(2) }}</dd>
            </div>
            <div>
              <dt>Team hits</dt>
              <dd>{{ friendlyHits }}</dd>
            </div>
            <div>
              <dt>Trades réussis</dt>
              <dd>{{ tradeKills }}</dd>
            </div>
            <div>
              <dt>Rounds survécus</dt>
              <dd>{{ roundsSurvived }}</dd>
            </div>
          </dl>
        </div>
      </section>
    </main>

    <main v-else class="event-player__main">
      <p class="event-player__loading">Chargement des stats joueur...</p>
    </main>
  </div>
</template>

<script setup lang="ts">
const API_BASE = 'http://localhost:5001';
const route = useRoute();

const playerId = computed(() => decodeURIComponent(route.params.playerId as string));
const eventSlug = computed(() => (route.query.event as string) || '');

const { data } = await useAsyncData<any | null>(
  () => `event-${eventSlug.value}`,
  async () => {
    if (!eventSlug.value) return null;
    try {
      const raw = await $fetch<any>(API_BASE + `/admin/events/${eventSlug.value}`);
      return raw ?? null;
    } catch {
      return null;
    }
  },
);

const eventName = computed(() => data.value?.name ?? '');

const player = computed(() => {
  const ev = data.value;
  if (!ev) return null;

  const fromMatches: any[] = [];
  for (const match of ev.matches as any[]) {
    for (const p of match.playerStats as any[]) {
      const key = p.steam64Id ?? p.name;
      if (key === playerId.value && p.initialTeamNumber === match.myTeamNumber) {
        fromMatches.push({ ...p, match });
      }
    }
  }

  if (!fromMatches.length) return null;

  const base = fromMatches[0];
  return {
    name: base.name as string,
    entries: fromMatches,
  };
});

const totals = computed(() => {
  const pl = player.value;
  if (!pl) {
    return {
      kills: 0,
      deaths: 0,
      assists: 0,
      rounds: 0,
      nades: 0,
      friendlyHits: 0,
      tradeKills: 0,
      roundsSurvived: 0,
      shotsFired: 0,
      shotsFiredEnemySpotted: 0,
      flashHitEnemy: 0,
      flashHitTeam: 0,
      flashesLeadingToKill: 0,
      tradeKillOpportunities: 0,
      tradeKillAttempts: 0,
      tradedDeathOpportunities: 0,
      tradedDeathAttempts: 0,
      heFoesDamageAvgSum: 0,
      heFriendsDamageAvgSum: 0,
      utilityOnDeathAvgSum: 0,
      counterStrafingGoodRatioSum: 0,
      flashAssist: 0,
      preaimSum: 0,
      reactionTimeSum: 0,
      sprayAccuracyEnemySpottedSum: 0,
      accuracyEnemySpottedSum: 0,
      accuracyHeadSum: 0,
      entryCount: 0,
    };
  }

  let kills = 0;
  let deaths = 0;
  let assists = 0;
  let rounds = 0;
  let nades = 0;
  let friendlyHits = 0;
  let tradeKills = 0;
  let roundsSurvived = 0;
  let shotsFired = 0;
  let shotsFiredEnemySpotted = 0;
  let flashHitEnemy = 0;
  let flashHitTeam = 0;
  let flashesLeadingToKill = 0;
  let tradeKillOpportunities = 0;
  let tradeKillAttempts = 0;
  let tradedDeathOpportunities = 0;
  let tradedDeathAttempts = 0;
  let tradedDeathsSucceed = 0;
  let heFoesDamageAvgSum = 0;
  let heFriendsDamageAvgSum = 0;
  let utilityOnDeathAvgSum = 0;
  let counterStrafingGoodRatioSum = 0;
  let flashAssist = 0;
  let preaimSum = 0;
  let reactionTimeSum = 0;
  let sprayAccuracyEnemySpottedSum = 0;
  let accuracyEnemySpottedSum = 0;
  let accuracyHeadSum = 0;
  let entryCount = 0;

  for (const entry of pl.entries) {
    const match = entry.match;
    const matchRounds =
      (typeof match.team2Score === 'number' ? match.team2Score : 0) +
      (typeof match.team3Score === 'number' ? match.team3Score : 0);

    kills += entry.totalKills ?? 0;
    deaths += entry.totalDeaths ?? 0;
    assists += entry.totalAssists ?? 0;
    rounds += matchRounds;
    nades +=
      (entry.flashbangThrown ?? 0) +
      (entry.heThrown ?? 0) +
      (entry.molotovThrown ?? 0) +
      (entry.smokeThrown ?? 0);
    friendlyHits += entry.shotsHitFriend ?? 0;
    tradeKills += entry.tradeKillsSucceed ?? 0;
    roundsSurvived += entry.roundsSurvived ?? 0;
    shotsFired += entry.shotsFired ?? 0;
    shotsFiredEnemySpotted += entry.shotsFiredEnemySpotted ?? 0;
    flashHitEnemy += entry.flashbangHitFoe ?? 0;
    flashHitTeam += entry.flashbangHitFriend ?? 0;
    flashesLeadingToKill += entry.flashbangLeadingToKill ?? 0;
    tradeKillOpportunities += entry.tradeKillOpportunities ?? 0;
    tradeKillAttempts += entry.tradeKillAttempts ?? 0;
    tradedDeathOpportunities += entry.tradedDeathOpportunities ?? 0;
    tradedDeathAttempts += entry.tradedDeathAttempts ?? 0;
    tradedDeathsSucceed += entry.tradedDeathsSucceed ?? 0;
    heFoesDamageAvgSum += entry.heFoesDamageAvg ?? 0;
    heFriendsDamageAvgSum += entry.heFriendsDamageAvg ?? 0;
    utilityOnDeathAvgSum += entry.utilityOnDeathAvg ?? 0;
    counterStrafingGoodRatioSum += entry.counterStrafingShotsGoodRatio ?? 0;
    flashAssist += entry.flashAssist ?? 0;
    preaimSum += entry.preaim ?? 0;
    reactionTimeSum += entry.reactionTime ?? 0;
    // certains exports Leetify utilisent un nom un peu long pour cette métrique
    sprayAccuracyEnemySpottedSum +=
      entry.sprayAccuracyEnemySpotted ?? entry.sprayAccuracyaccuracyEnemySpotted ?? 0;
    accuracyEnemySpottedSum += entry.accuracyEnemySpotted ?? 0;
    accuracyHeadSum += entry.accuracyHead ?? 0;
    entryCount += 1;
  }

  return {
    kills,
    deaths,
    assists,
    rounds,
    nades,
    friendlyHits,
    tradeKills,
    roundsSurvived,
    shotsFired,
    shotsFiredEnemySpotted,
    flashHitEnemy,
    flashHitTeam,
    flashesLeadingToKill,
    tradeKillOpportunities,
    tradeKillAttempts,
    tradedDeathOpportunities,
    tradedDeathAttempts,
    tradedDeathsSucceed,
    heFoesDamageAvgSum,
    heFriendsDamageAvgSum,
    utilityOnDeathAvgSum,
    counterStrafingGoodRatioSum,
    flashAssist,
    preaimSum,
    reactionTimeSum,
    sprayAccuracyEnemySpottedSum,
    accuracyEnemySpottedSum,
    accuracyHeadSum,
    entryCount,
  };
});

const totalKills = computed(() => totals.value.kills);
const totalDeaths = computed(() => totals.value.deaths);
const roundsPlayed = computed(() => totals.value.rounds || 1);

const kpr = computed(() => (totals.value.rounds ? totals.value.kills / totals.value.rounds : 0));
const dpr = computed(() => (totals.value.rounds ? totals.value.deaths / totals.value.rounds : 0));
const apr = computed(() => (totals.value.rounds ? totals.value.assists / totals.value.rounds : 0));

const kd = computed(() => {
  if (!totals.value.deaths) return totals.value.kills;
  return totals.value.kills / totals.value.deaths;
});

const nadesPerRound = computed(() =>
  totals.value.rounds ? totals.value.nades / totals.value.rounds : 0,
);

const friendlyHits = computed(() => totals.value.friendlyHits);
const tradeKills = computed(() => totals.value.tradeKills);
const roundsSurvived = computed(() => totals.value.roundsSurvived);

const shotsFired = computed(() => totals.value.shotsFired);
const shotsFiredEnemySpotted = computed(
  () => totals.value.shotsFiredEnemySpotted,
);
const flashHitEnemy = computed(() => totals.value.flashHitEnemy);
const flashHitTeam = computed(() => totals.value.flashHitTeam);
const flashesLeadingToKill = computed(
  () => totals.value.flashesLeadingToKill,
);

const tradeKillOpportunities = computed(
  () => totals.value.tradeKillOpportunities,
);
const tradeKillAttempts = computed(
  () => totals.value.tradeKillAttempts,
);
const tradedDeathOpportunities = computed(
  () => totals.value.tradedDeathOpportunities,
);
const tradedDeathAttempts = computed(
  () => totals.value.tradedDeathAttempts,
);

const tradedDeathsSucceed = computed(
  () => totals.value.tradedDeathsSucceed,
);

const heFoesDamageAvg = computed(() => {
  const count = totals.value.entryCount || 1;
  return totals.value.heFoesDamageAvgSum / count;
});

const heFriendsDamageAvg = computed(() => {
  const count = totals.value.entryCount || 1;
  return totals.value.heFriendsDamageAvgSum / count;
});

const utilityOnDeathAvg = computed(() => {
  const count = totals.value.entryCount || 1;
  return totals.value.utilityOnDeathAvgSum / count;
});

const counterStrafingGoodRatio = computed(() => {
  const count = totals.value.entryCount || 1;
  return totals.value.counterStrafingGoodRatioSum / count;
});

const flashAssist = computed(() => totals.value.flashAssist);

const preaim = computed(() => {
  const count = totals.value.entryCount || 1;
  return totals.value.preaimSum / count;
});

const reactionTime = computed(() => {
  const count = totals.value.entryCount || 1;
  return totals.value.reactionTimeSum / count;
});

const sprayAccuracyEnemySpotted = computed(() => {
  const count = totals.value.entryCount || 1;
  return totals.value.sprayAccuracyEnemySpottedSum / count;
});

const accuracyEnemySpotted = computed(() => {
  const count = totals.value.entryCount || 1;
  return totals.value.accuracyEnemySpottedSum / count;
});

const accuracyHead = computed(() => {
  const count = totals.value.entryCount || 1;
  return totals.value.accuracyHeadSum / count;
});

// Approximations : pas de KAST/ADR précis pour l'instant
const kast = computed(() => 0);
const adr = computed(() => 0);

const impact = computed(
  () => 2.13 * kpr.value + 0.42 * apr.value - 0.41,
);

const rating2 = computed(
  () =>
    0.0073 * kast.value +
    0.3591 * kpr.value +
    -0.5329 * dpr.value +
    0.2372 * impact.value +
    0.0032 * adr.value +
    0.1587,
);

// ----- Scores "HLTV-like" plus réalistes -----
function clampScore(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function clamp01(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

// ratio de tirs utiles : balles tirées quand un ennemi est vu vs balles totales
const shotEfficiency = computed(() => {
  if (!shotsFired.value) return 0;
  return shotsFiredEnemySpotted.value / shotsFired.value; // 0–1
});

const firepowerScore = computed(() => {
  const kprNorm = clamp01(kpr.value / 1.2); // cap à 1

  // qualité de visée (toutes ces métriques sont supposées entre 0 et 1)
  const aimRaw =
    (preaim.value +
      sprayAccuracyEnemySpotted.value +
      accuracyEnemySpotted.value +
      accuracyHead.value) /
    4;
  const aimQuality = clamp01(aimRaw);

  // temps de réaction : 200 ms = très bon, 700 ms = mauvais
  let reactionComponent = 0;
  if (reactionTime.value > 0) {
    const clamped = Math.max(200, Math.min(700, reactionTime.value));
    reactionComponent = clamp01((700 - clamped) / 500); // 0–1
  }

  // On construit un score normalisé 0–1, puis on le projette sur 0–90.
  // Poids : 40% KPR, 20% tirs utiles, 30% qualité de visée, 10% réactivité.
  const composite =
    0.4 * kprNorm +
    0.2 * clamp01(shotEfficiency.value) +
    0.3 * aimQuality +
    0.1 * reactionComponent; // 0–1

  // Même avec toutes les métriques à 1, on plafonne à 90.
  return clampScore(composite * 90);
});

const tradingScore = computed(() => {
  const rounds = roundsPlayed.value || 1;

  const killAttemptsPerRound = tradeKillAttempts.value / rounds;
  const deathAttemptsPerRound = tradedDeathAttempts.value / rounds;

  const killSuccessRate = tradeKillAttempts.value
    ? tradeKills.value / tradeKillAttempts.value
    : 0;
  const deathSuccessRate = tradedDeathAttempts.value
    ? tradedDeathsSucceed.value / tradedDeathAttempts.value
    : 0;

  const volume = (killAttemptsPerRound + deathAttemptsPerRound) * 30; // volume de trades
  const success = (killSuccessRate + deathSuccessRate) * 35; // réussite

  const raw = volume + success;
  if (!raw) return 0;
  return clampScore(raw);
});

const utilityScore = computed(() => {
  const rounds = roundsPlayed.value || 1;
  const flashesEnemyPerRound = flashHitEnemy.value / rounds; // plus c'est haut, mieux c'est
  const flashesTeamPerRound = flashHitTeam.value / rounds; // doit pénaliser
  const leadingPerRound = flashesLeadingToKill.value / rounds; // très positif

  // Base positive : HE qui font des dégâts ennemis, utilité non utilisée à la mort,
  // bon counter-strafing, flashes qui mènent à un kill et assists
  const positive =
    flashesEnemyPerRound * 30 +
    leadingPerRound * 60 +
    heFoesDamageAvg.value * 0.4 +
    utilityOnDeathAvg.value * 0.05 +
    counterStrafingGoodRatio.value * 15 +
    flashAssist.value * 2;

  // Malus : dégâts HE sur mates, flashes sur mates et team hits en général
  const negative =
    flashesTeamPerRound * 60 + heFriendsDamageAvg.value * 0.8 + friendlyHits.value * 0.5;

  const raw = positive - negative;
  return clampScore(raw);
});

const clutchScore = computed(() => {
  const surviveRate = roundsPlayed.value
    ? roundsSurvived.value / roundsPlayed.value
    : 0;
  // 0–100 directement sur le taux de rounds survécus
  return clampScore(surviveRate * 100);
});

const initials = computed(() => {
  const name = player.value?.name ?? '';
  const parts = name.split(' ');
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
});
</script>

<style scoped lang="scss">
@use '~/assets/styles/variables' as *;

.event-player {
  min-height: 100vh;
  background-color: $color-bg;
  color: $color-text;

  &__main {
    max-width: 1120px;
    margin: 0 auto;
    padding: $spacing-2xl $spacing-lg;
  }

  &__loading {
    color: $color-text-soft;
    font-size: $font-size-sm;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    gap: $spacing-xl;
    margin-bottom: $spacing-2xl;
  }

  &__identity {
    display: flex;
    align-items: center;
    gap: $spacing-md;
  }

  &__avatar {
    width: 64px;
    height: 64px;
    border-radius: 999px;
    background: radial-gradient(circle at 30% 20%, $color-accent, $color-surface);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
  }

  &__name {
    font-size: $font-size-xl;
    font-weight: 600;
  }

  &__subtitle {
    font-size: $font-size-sm;
    color: $color-text-soft;
  }

  &__rating-block {
    min-width: 260px;
    padding: $spacing-md $spacing-lg;
    border-radius: $radius-lg;
    background: linear-gradient(135deg, rgba(34, 197, 94, 0.12), $color-surface);
    border: 1px solid $color-border;
  }

  &__rating-label {
    font-size: $font-size-xs;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: $color-text-soft;
    margin-bottom: $spacing-xs;
  }

  &__rating-value {
    font-size: 32px;
    font-weight: 600;
    margin-bottom: $spacing-xs;
  }

  &__rating-bar {
    width: 100%;
    height: 6px;
    border-radius: $radius-pill;
    background-color: $color-surface-alt;
    overflow: hidden;
    margin-bottom: $spacing-sm;
  }

  &__rating-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, $color-accent-soft, $color-accent);
  }

  &__rating-meta {
    display: flex;
    justify-content: space-between;
    font-size: $font-size-xs;

    &-label {
      color: $color-text-soft;
      margin-right: 4px;
    }

    &-value {
      font-weight: 500;
    }
  }

  &__skills {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: $spacing-md;
    margin-bottom: $spacing-2xl;
  }

  &__skill-card {
    border-radius: $radius-md;
    padding: $spacing-md;
    background-color: $color-surface;
    border: 1px solid $color-border;
  }

  &__skill-header {
    display: flex;
    justify-content: space-between;
    font-size: $font-size-xs;
    margin-bottom: $spacing-xs;
  }

  &__skill-bar {
    width: 100%;
    height: 4px;
    border-radius: $radius-pill;
    background-color: $color-surface-alt;
    overflow: hidden;
  }

  &__skill-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, $color-accent-soft, $color-accent);
  }

  &__stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: $spacing-xl;
  }

  &__stats-column {
    border-radius: $radius-md;
    padding: $spacing-md;
    background-color: $color-surface;
    border: 1px solid $color-border;
  }

  &__stats-title {
    font-size: $font-size-sm;
    font-weight: 600;
    margin-bottom: $spacing-sm;
  }

  &__stats-list {
    display: grid;
    gap: $spacing-xs;
    font-size: $font-size-xs;

    div {
      display: flex;
      justify-content: space-between;
    }

    dt {
      color: $color-text-soft;
    }

    dd {
      font-weight: 500;
    }
  }
}
</style>
