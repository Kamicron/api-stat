export type HltvInput = {
  kills: number;
  deaths: number;
  assists: number;
  rounds: number;
  totalDamage: number;
  roundsSurvived: number;
  tradedDeathsSucceed: number;
};

export type HltvOutput = {
  rating2: number;
  kpr: number;
  dpr: number;
  apr: number;
  adr: number;
  kast: number;
  impact: number;
};

function clamp(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export function computeHltvRating2(input: HltvInput): HltvOutput {
  const rounds = input.rounds || 1;
  const kills = Math.max(0, input.kills || 0);
  const deaths = Math.max(0, input.deaths || 0);
  const assists = Math.max(0, input.assists || 0);
  const totalDamage = Math.max(0, input.totalDamage || 0);
  const survived = Math.max(0, input.roundsSurvived || 0);
  const traded = Math.max(0, input.tradedDeathsSucceed || 0);

  const kpr = kills / rounds;
  const dpr = deaths / rounds;
  const apr = assists / rounds;
  const adr = totalDamage / rounds;

  const killRounds = Math.min(rounds, kills);
  const assistRounds = Math.min(rounds, assists);
  const survivedRounds = Math.min(rounds, survived);
  const tradedRounds = Math.min(rounds, traded);
  const okKastApprox = killRounds + assistRounds + survivedRounds + tradedRounds;
  const kastRatio = clamp(okKastApprox / rounds, 0, 1);
  const kast = kastRatio * 100;

  const impact = 2.13 * kpr + 0.42 * apr - 0.41;

  const rating2 =
    0.0073 * kast +
    0.3591 * kpr +
    -0.5329 * dpr +
    0.2372 * impact +
    0.0032 * adr +
    0.1587;

  return {
    rating2,
    kpr,
    dpr,
    apr,
    adr,
    kast,
    impact,
  };
}
