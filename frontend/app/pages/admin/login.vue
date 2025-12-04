<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-900 text-slate-50">
    <form class="w-full max-w-sm space-y-4 bg-slate-800 p-6 rounded-xl shadow-xl border border-slate-700"
      @submit.prevent="onSubmit">
      <h1 class="text-xl font-semibold text-center">Admin Login</h1>

      <div class="space-y-1">
        <label class="block text-sm font-medium" for="email">Email</label>
        <input id="email" v-model="email" type="email" required
          class="w-full rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
      </div>

      <div class="space-y-1">
        <label class="block text-sm font-medium" for="password">Mot de passe</label>
        <input id="password" v-model="password" type="password" required
          class="w-full rounded-md bg-slate-900 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
      </div>

      <p v-if="error" class="text-sm text-red-400">{{ error }}</p>

      <button type="submit"
        class="w-full inline-flex items-center justify-center rounded-md bg-emerald-500 px-3 py-2 text-sm font-medium text-slate-900 hover:bg-emerald-400 disabled:opacity-60"
        :disabled="loading">
        <span v-if="!loading">Se connecter</span>
        <span v-else>Connexion...</span>
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { useRuntimeConfig, navigateTo } from '#imports';
import { useAuthToken } from '~/composables/useAuthToken';

const email = ref('admin@pi-cto.top');
const password = ref('CSBootcamp2025!!');
const loading = ref(false);
const error = ref<string | null>(null);

const API_BASE = 'http://localhost:5001';
const config = useRuntimeConfig();
const { setToken } = useAuthToken();

async function onSubmit() {
  error.value = null;
  loading.value = true;
  try {
    const res = await $fetch<{ accessToken: string }>(
      API_BASE + '/auth/login',
      {
        method: 'POST',
        body: {
          email: email.value,
          password: password.value,
        },
      },
    );

    setToken(res.accessToken);
    await navigateTo('/admin/matches');
  } catch (e: any) {
    error.value = e?.data?.message ?? 'Impossible de se connecter';
  } finally {
    loading.value = false;
  }
}
</script>
