<template>
  <div class="min-h-screen bg-slate-900 text-slate-50">
    <header class="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
      <h1 class="text-lg font-semibold">Admin · Import Leetify</h1>
      <button class="text-sm text-slate-300 hover:text-red-400" @click="logout">
        Déconnexion
      </button>
    </header>

    <main class="max-w-3xl mx-auto px-6 py-8 space-y-6">
      <section class="space-y-3">
        <label class="block text-sm font-medium" for="matchId">ID du match Leetify</label>
        <div class="flex gap-2">
          <input id="matchId" v-model="matchId" type="text" placeholder="4838d49d-d312-42b5-a80d-0350f5761971"
            class="flex-1 rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
          <button
            class="inline-flex items-center rounded-md bg-emerald-500 px-3 py-2 text-sm font-medium text-slate-900 hover:bg-emerald-400 disabled:opacity-60"
            :disabled="loading || !matchId" @click="importMatch">
            <span v-if="!loading">Importer &amp; Sauver</span>
            <span v-else>Import...</span>
          </button>
        </div>
        <p class="text-xs text-slate-400">
          Cette action appelle l'API Leetify via le backend et enregistre le match + stats de tes joueurs en base.
        </p>
      </section>

      <section v-if="result" class="border border-slate-800 rounded-xl p-4 bg-slate-950/40 space-y-2">
        <h2 class="text-sm font-semibold">Résultat de l'import</h2>
        <p class="text-xs text-slate-400 break-all">Match ID : {{ result.matchId }}</p>
        <p class="text-sm">
          Map : <span class="font-mono">{{ result.mapName || 'inconnue' }}</span>
        </p>
        <p class="text-sm">
          Score :
          <span class="font-mono">{{ result.team2Score ?? '-' }} - {{ result.team3Score ?? '-' }}</span>
        </p>
        <p class="text-sm">
          Stats joueurs sauvegardées :
          <span class="font-semibold">{{ result.savedStatsCount }}</span>
        </p>
      </section>

      <p v-if="error" class="text-sm text-red-400">{{ error }}</p>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuthToken } from '~/composables/useAuthToken';

const API_BASE = 'http://localhost:5001';
const matchId = ref('');
const loading = ref(false);
const error = ref<string | null>(null);
const result = ref<
  | {
    matchId: string;
    mapName: string | null;
    finishedAt: string | null;
    team2Score: number | null;
    team3Score: number | null;
    savedStatsCount: number;
  }
  | null
>(null);

const config = useRuntimeConfig();
const { token, setToken } = useAuthToken();

async function importMatch() {
  if (!token.value) {
    await navigateTo('/admin/login');
    return;
  }

  error.value = null;
  result.value = null;
  loading.value = true;

  try {
    const raw = await $fetch<any>(API_BASE + '/admin/matches/import', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token.value}`,
      },
      body: {
        matchId: matchId.value,
      },
    });

    const team2 = Array.isArray(raw.team_scores)
      ? raw.team_scores.find((t: any) => t.team_number === 2)
      : null;
    const team3 = Array.isArray(raw.team_scores)
      ? raw.team_scores.find((t: any) => t.team_number === 3)
      : null;

    result.value = {
      matchId: raw.id ?? matchId.value,
      mapName: raw.map_name ?? null,
      finishedAt: raw.finished_at ?? null,
      team2Score: team2?.score ?? null,
      team3Score: team3?.score ?? null,
      // Pour l'instant on ne sauvegarde pas encore en base dans cette version simplifiée
      savedStatsCount: 0,
    };
  } catch (e: any) {
    error.value = e?.data?.message ?? 'Erreur lors de l\'import du match';
  } finally {
    loading.value = false;
  }
}

function logout() {
  setToken(null);
  navigateTo('/admin/login');
}
</script>
