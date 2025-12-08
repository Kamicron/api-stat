<template>
  <div class="min-h-screen bg-slate-950 text-slate-50">
    <main class="max-w-5xl mx-auto px-6 py-10 space-y-6">
      <header class="flex items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight">Événements</h1>
          <p class="text-sm text-slate-400">Sélectionne un événement pour voir les matchs et statistiques.</p>
        </div>
        <NuxtLink to="/admin/matches"
          class="inline-flex items-center rounded-md bg-slate-800 px-3 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700 border border-slate-700">
          Admin · Import Leetify
        </NuxtLink>
      </header>

      <section>
        <div v-if="pending" class="text-sm text-slate-400">Chargement des événements...</div>
        <div v-else-if="!events.length" class="text-sm text-slate-500">
          Aucun événement pour l'instant. Va sur l'admin pour en créer un.
        </div>

        <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <NuxtLink v-for="ev in events" :key="ev.id" :to="`/events/${ev.slug}`"
            class="group rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-emerald-500/70 hover:bg-slate-900/90 transition-colors flex flex-col justify-between">
            <div class="space-y-1">
              <h2 class="text-sm font-semibold group-hover:text-emerald-300 truncate">{{ ev.name }}</h2>
              <p class="text-[11px] text-slate-500">{{ ev.slug }}</p>
            </div>
            <div class="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span>Matchs : {{ ev.matchesCount }}</span>
            </div>
          </NuxtLink>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
const API_BASE = 'http://localhost:5001';

type EventSummary = {
  id: number;
  name: string;
  slug: string;
  matchesCount: number;
};

const { data, pending } = await useAsyncData('events-list', async () => {
  const raw = await $fetch<any[]>(API_BASE + '/admin/events');
  return raw.map((ev) => ({
    id: ev.id,
    name: ev.name,
    slug: ev.slug,
    matchesCount: Array.isArray(ev.matches) ? ev.matches.length : 0,
  })) as EventSummary[];
});

const events = computed(() => data.value ?? []);
</script>

<style scoped>
/* .test {} */
</style>