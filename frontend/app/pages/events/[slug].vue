<template>
  <div class="min-h-screen bg-slate-950 text-slate-50">
    <main class="max-w-5xl mx-auto px-6 py-10 space-y-6">
      <header class="flex items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight">{{ event?.name || 'Événement' }}</h1>
          <p class="text-sm text-slate-400" v-if="event">
            Slug : <span class="font-mono">{{ event.slug }}</span>
          </p>
        </div>
        <NuxtLink to="/"
          class="inline-flex items-center rounded-md bg-slate-800 px-3 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700 border border-slate-700">
          ← Retour aux événements
        </NuxtLink>
      </header>

      <section v-if="pending" class="text-sm text-slate-400">
        Chargement des données de l'événement...
      </section>

      <section v-else-if="!event" class="text-sm text-red-400">
        Événement introuvable.
      </section>

      <section v-else class="space-y-4">
        <h2 class="text-sm font-semibold">Matchs</h2>
        <div v-if="!event.matches.length" class="text-sm text-slate-500">
          Aucun match importé pour cet événement pour l'instant.
        </div>
        <div v-else class="space-y-3">
          <div v-for="match in event.matches" :key="match.id"
            class="rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div class="space-y-0.5">
                <div class="font-mono text-[11px] text-slate-400 break-all">Leetify ID : {{ match.leetifyId }}</div>
                <div class="text-sm">
                  Map : <span class="font-mono">{{ match.mapName }}</span>
                </div>
                <div>
                  Score :
                  <span class="font-mono">{{ match.team2Score ?? '-' }} - {{ match.team3Score ?? '-' }}</span>
                </div>
              </div>
              <div class="text-right text-[11px] text-slate-400 space-y-1">
                <div v-if="match.finishedAt">
                  {{ formatDate(match.finishedAt) }}
                </div>
                <div v-if="match.myTeamNumber">
                  <span class="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
                    :class="match.myTeamWon ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/40' : 'bg-red-500/10 text-red-300 border border-red-500/40'">
                    {{ match.myTeamWon ? 'Victoire' : 'Défaite' }} (équipe {{ match.myTeamNumber }})
                  </span>
                </div>
              </div>
            </div>

            <details class="text-[11px] text-slate-300">
              <summary class="cursor-pointer text-slate-400 hover:text-slate-200">
                Voir les stats joueurs ({{ match.playerStats.length }})
              </summary>
              <div class="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <h3 class="font-semibold mb-1 text-xs">Équipe 2</h3>
                  <table class="w-full border-collapse text-[11px]">
                    <thead class="bg-slate-900/60">
                      <tr>
                        <th class="border border-slate-800 px-2 py-1 text-left">Joueur</th>
                        <th class="border border-slate-800 px-2 py-1 text-right">K</th>
                        <th class="border border-slate-800 px-2 py-1 text-right">D</th>
                        <th class="border border-slate-800 px-2 py-1 text-right">A</th>
                        <th class="border border-slate-800 px-2 py-1 text-right">K/D</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="p in match.playerStats.filter((ps) => ps.initialTeamNumber === 2)" :key="p.id">
                        <td class="border border-slate-800 px-2 py-1 truncate" :title="p.name">{{ p.name }}</td>
                        <td class="border border-slate-800 px-2 py-1 text-right">{{ p.totalKills }}</td>
                        <td class="border border-slate-800 px-2 py-1 text-right">{{ p.totalDeaths }}</td>
                        <td class="border border-slate-800 px-2 py-1 text-right">{{ p.totalAssists }}</td>
                        <td class="border border-slate-800 px-2 py-1 text-right">{{ formatKd(p.kdRatio) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div>
                  <h3 class="font-semibold mb-1 text-xs">Équipe 3</h3>
                  <table class="w-full border-collapse text-[11px]">
                    <thead class="bg-slate-900/60">
                      <tr>
                        <th class="border border-slate-800 px-2 py-1 text-left">Joueur</th>
                        <th class="border border-slate-800 px-2 py-1 text-right">K</th>
                        <th class="border border-slate-800 px-2 py-1 text-right">D</th>
                        <th class="border border-slate-800 px-2 py-1 text-right">A</th>
                        <th class="border border-slate-800 px-2 py-1 text-right">K/D</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="p in match.playerStats.filter((ps) => ps.initialTeamNumber === 3)" :key="p.id">
                        <td class="border border-slate-800 px-2 py-1 truncate" :title="p.name">{{ p.name }}</td>
                        <td class="border border-slate-800 px-2 py-1 text-right">{{ p.totalKills }}</td>
                        <td class="border border-slate-800 px-2 py-1 text-right">{{ p.totalDeaths }}</td>
                        <td class="border border-slate-800 px-2 py-1 text-right">{{ p.totalAssists }}</td>
                        <td class="border border-slate-800 px-2 py-1 text-right">{{ formatKd(p.kdRatio) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </details>
          </div>
        </div>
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
  initialTeamNumber: number;
  totalKills: number;
  totalDeaths: number;
  totalAssists: number;
  kdRatio: number;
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

function formatDate(value: string | null) {
  if (!value) return '';
  const d = new Date(value);
  return d.toLocaleString();
}

function formatKd(kd: number) {
  if (!kd && kd !== 0) return '';
  return kd.toFixed(2);
}
</script>
