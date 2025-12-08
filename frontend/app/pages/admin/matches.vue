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
          <label class="block text-xs text-slate-400" for="eventId">Événement (optionnel)</label>
          <select id="eventId" v-model.number="selectedEventId"
            class="w-48 rounded-md bg-slate-900 border border-slate-700 px-3 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500">
            <option :value="undefined">Aucun</option>
            <option v-for="ev in events" :key="ev.id" :value="ev.id">{{ ev.name }}</option>
          </select>
        </div>
        <div class="space-y-1 pt-2 border-t border-slate-800 pt-3 mt-2">
          <p class="text-xs text-slate-400 font-semibold">Créer un nouvel événement</p>
          <div class="flex flex-col sm:flex-row gap-2 items-start sm:items-end">
            <input v-model="newEventName" type="text" placeholder="Nom de l'événement"
              class="flex-1 rounded-md bg-slate-900 border border-slate-700 px-3 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <button
              class="inline-flex items-center rounded-md bg-slate-700 px-3 py-1 text-xs font-medium text-slate-50 hover:bg-slate-600 disabled:opacity-60"
              :disabled="creatingEvent || !newEventName" @click="createEvent">
              <span v-if="!creatingEvent">Créer</span>
              <span v-else>Création...</span>
            </button>
          </div>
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
        <p class="text-sm">
          Stats joueurs sauvegardées :
          <span class="font-semibold">{{ result.savedStatsCount }}</span>
        </p>
        <p class="text-sm">Stats joueurs :</p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <h3 class="font-semibold mb-1">Équipe 2</h3>
            <table class="w-full border-collapse text-[11px]">
              <thead class="bg-slate-900/60">
                <tr>
                  <th class="border border-slate-800 px-2 py-1 text-left">Joueur</th>
                  <th class="border border-slate-800 px-2 py-1 text-right">K</th>
                  <th class="border border-slate-800 px-2 py-1 text-right">D</th>
                  <th class="border border-slate-800 px-2 py-1 text-right">A</th>
                  <th class="border border-slate-800 px-2 py-1 text-right">K/D</th>
                  <th class="border border-slate-800 px-2 py-1 text-right">MVP</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in result.team2Players" :key="p.steam64Id">
                  <td class="border border-slate-800 px-2 py-1 truncate" :title="p.name">{{ p.name }}</td>
                  <td class="border border-slate-800 px-2 py-1 text-right">{{ p.kills }}</td>
                  <td class="border border-slate-800 px-2 py-1 text-right">{{ p.deaths }}</td>
                  <td class="border border-slate-800 px-2 py-1 text-right">{{ p.assists }}</td>
                  <td class="border border-slate-800 px-2 py-1 text-right">{{ p.kd }}</td>
                  <td class="border border-slate-800 px-2 py-1 text-right">{{ p.mvps }}</td>
                </tr>
                <tr v-if="!result.team2Players.length">
                  <td colspan="6" class="border border-slate-800 px-2 py-1 text-center text-slate-500">Aucun joueur
                    suivi sur cette équipe</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h3 class="font-semibold mb-1">Équipe 3</h3>
            <table class="w-full border-collapse text-[11px]">
              <thead class="bg-slate-900/60">
                <tr>
                  <th class="border border-slate-800 px-2 py-1 text-left">Joueur</th>
                  <th class="border border-slate-800 px-2 py-1 text-right">K</th>
                  <th class="border border-slate-800 px-2 py-1 text-right">D</th>
                  <th class="border border-slate-800 px-2 py-1 text-right">A</th>
                  <th class="border border-slate-800 px-2 py-1 text-right">K/D</th>
                  <th class="border border-slate-800 px-2 py-1 text-right">MVP</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in result.team3Players" :key="p.steam64Id">
                  <td class="border border-slate-800 px-2 py-1 truncate" :title="p.name">{{ p.name }}</td>
                  <td class="border border-slate-800 px-2 py-1 text-right">{{ p.kills }}</td>
                  <td class="border border-slate-800 px-2 py-1 text-right">{{ p.deaths }}</td>
                  <td class="border border-slate-800 px-2 py-1 text-right">{{ p.assists }}</td>
                  <td class="border border-slate-800 px-2 py-1 text-right">{{ p.kd }}</td>
                  <td class="border border-slate-800 px-2 py-1 text-right">{{ p.mvps }}</td>
                </tr>
                <tr v-if="!result.team3Players.length">
                  <td colspan="6" class="border border-slate-800 px-2 py-1 text-center text-slate-500">Aucun joueur
                    suivi sur cette équipe</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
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
const events = ref<Array<{ id: number; name: string; slug: string }>>([]);
const selectedEventId = ref<number | undefined>(undefined);
const newEventName = ref('');
const creatingEvent = ref(false);
const result = ref<
  | {
    matchId: string;
    mapName: string | null;
    finishedAt: string | null;
    team2Score: number | null;
    team3Score: number | null;
    savedStatsCount: number;
    team2Players: Array<{
      steam64Id: string;
      name: string;
      kills: number;
      deaths: number;
      assists: number;
      kd: string;
      mvps: number;
    }>;
    team3Players: Array<{
      steam64Id: string;
      name: string;
      kills: number;
      deaths: number;
      assists: number;
      kd: string;
      mvps: number;
    }>;
  }
  | null
>(null);

const config = useRuntimeConfig();
const { token, setToken } = useAuthToken();

onMounted(async () => {
  if (!token.value) {
    return;
  }
  await loadEvents();
});

async function loadEvents() {
  try {
    const list = await $fetch<Array<{ id: number; name: string; slug: string }>>(
      API_BASE + '/admin/events',
      {
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
      },
    );
    events.value = list;
  } catch {
    // silencieux pour l'instant
  }
}

async function createEvent() {
  if (!token.value || !newEventName.value) {
    return;
  }

  creatingEvent.value = true;
  try {
    const base = newEventName.value.trim().toLowerCase();
    const slug = base
      .normalize('NFD')
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 60);

    const created = await $fetch<{ id: number; name: string; slug: string }>(
      API_BASE + '/admin/events',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
        body: {
          name: newEventName.value,
          slug,
        },
      },
    );

    newEventName.value = '';
    // rafraîchir la liste et sélectionner automatiquement le nouvel event
    await loadEvents();
    selectedEventId.value = created.id;
  } catch (e) {
    // tu pourras gérer un message d'erreur plus tard si besoin
    console.error('Erreur création événement', e);
  } finally {
    creatingEvent.value = false;
  }
}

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

    const rawStats = Array.isArray(raw.stats) ? raw.stats : [];
    const team2Players = rawStats
      .filter((s: any) => s.initial_team_number === 2)
      .map((s: any) => ({
        steam64Id: s.steam64_id,
        name: s.name,
        kills: s.total_kills,
        deaths: s.total_deaths,
        assists: s.total_assists,
        kd: s.kd_ratio?.toFixed(2) ?? '0.00',
        mvps: s.mvps,
      }));

    const team3Players = rawStats
      .filter((s: any) => s.initial_team_number === 3)
      .map((s: any) => ({
        steam64Id: s.steam64_id,
        name: s.name,
        kills: s.total_kills,
        deaths: s.total_deaths,
        assists: s.total_assists,
        kd: s.kd_ratio?.toFixed(2) ?? '0.00',
        mvps: s.mvps,
      }));

    result.value = {
      matchId: raw.id ?? matchId.value,
      mapName: raw.map_name ?? null,
      finishedAt: raw.finished_at ?? null,
      team2Score: team2?.score ?? null,
      team3Score: team3?.score ?? null,
      savedStatsCount: raw.savedStatsCount ?? 0,
      team2Players,
      team3Players,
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
        eventId: selectedEventId.value,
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
