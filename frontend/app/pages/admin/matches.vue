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
            class="inline-flex items-center rounded-md bg-slate-700 px-3 py-2 text-sm font-medium text-slate-50 hover:bg-slate-600 disabled:opacity-60"
            :disabled="loading || !matchId" @click="previewMatch">
            <span v-if="!loading">Prévisualiser</span>
            <span v-else>Chargement...</span>
          </button>
          <button
            class="inline-flex items-center rounded-md bg-emerald-500 px-3 py-2 text-sm font-medium text-slate-900 hover:bg-emerald-400 disabled:opacity-60"
            :disabled="loading || !matchId || !result" @click="importMatch">
            <span v-if="!loading">Sauvegarder</span>
            <span v-else>Sauvegarde...</span>
          </button>
        </div>
        <p class="text-xs text-slate-400">
          "Prévisualiser" appelle l'API Leetify via le backend sans rien sauvegarder.
          "Sauvegarder" enregistre le match + les stats de tes joueurs suivis en base.
        </p>
        <div class="space-y-1 pt-2">
          <label class="block text-xs text-slate-400" for="eventId">ID de l'événement (optionnel)</label>
          <input id="eventId" v-model.number="eventId" type="number" min="1" placeholder="1"
            class="w-32 rounded-md bg-slate-900 border border-slate-700 px-3 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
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
        <p class="text-sm">Stats joueurs :</p>
        <div></div>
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

async function previewMatch() {
  if (!token.value) {
    await navigateTo('/admin/login');
    return;
  }

  error.value = null;
  result.value = null;
  loading.value = true;

  try {
    const raw = await $fetch<any>(API_BASE + '/admin/matches/preview', {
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
      savedStatsCount: raw.savedStatsCount ?? 0,
    };
  } catch (e: any) {
    error.value = e?.data?.message ?? 'Erreur lors de l\'import du match';
  } finally {
    loading.value = false;
  }
}

async function importMatch() {
  if (!token.value) {
    await navigateTo('/admin/login');
    return;
  }

  error.value = null;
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
      savedStatsCount: raw.savedStatsCount ?? 0,
    };
  } catch (e: any) {
    error.value = e?.data?.message ?? 'Erreur lors de la sauvegarde du match';
  } finally {
    loading.value = false;
  }
}

function logout() {
  setToken(null);
  navigateTo('/admin/login');
}
</script>
