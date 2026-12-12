<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/core/stores/auth'

// Écran provisoire : les fonctionnalités arrivent dans les prochains lots
const route = useRoute()
const auth = useAuthStore()
</script>

<template>
  <div class="px-5 py-6 lg:px-9 lg:py-8">
    <p class="text-sm text-neutral-500">Bonjour {{ auth.user?.firstName }}</p>
    <h1 class="text-2xl font-semibold tracking-tight">{{ route.meta.title }}</h1>
    <div class="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
      <div class="grid size-14 place-items-center rounded-2xl bg-primary-50 text-3xl text-primary-600"><i aria-hidden="true" class="bx bx-hard-hat" /></div>
      <h2 class="mt-4 text-lg font-semibold">Bientôt disponible</h2>
      <p class="mt-1 max-w-sm text-neutral-500">Cet écran fait partie des prochaines étapes de la nouvelle webapp.</p>
    </div>
  </div>
</template>
