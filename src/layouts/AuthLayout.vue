<script setup lang="ts">
import BrandLogo from '@/shared/components/BrandLogo.vue'

const SAMPLE = [
  { client: 'Nadège Obiang', date: '12/12/2026', amount: '105 000 FCFA', status: 'Payée', cls: 'bg-success-50 text-success-700' },
  { client: 'Hôtel du Lac', date: '11/12/2026', amount: '480 000 FCFA', status: 'Brouillon', cls: 'bg-neutral-100 text-neutral-600' },
  { client: 'Jean-Marc Ndong', date: '10/12/2026', amount: '32 500 FCFA', status: 'Payée', cls: 'bg-success-50 text-success-700' },
]
</script>

<template>
  <div class="grid min-h-dvh bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
    <!-- Panneau de marque (PC uniquement) -->
    <aside class="relative hidden overflow-hidden lg:sticky lg:top-0 lg:h-dvh bg-gradient-to-b from-navy-900 to-navy-800 p-12 text-white lg:flex lg:flex-col">
      <RouterLink to="/"><BrandLogo light /></RouterLink>
      <div class="mt-auto max-w-md">
        <h2 class="text-[2rem] leading-tight font-semibold tracking-tight">La facturation simple pour votre commerce.</h2>
        <ul class="mt-6 space-y-3 text-primary-100">
          <li class="flex items-center gap-3"><i aria-hidden="true" class="bx bx-receipt text-xl text-coral-500" />Des factures en FCFA en une minute</li>
          <li class="flex items-center gap-3"><i aria-hidden="true" class="bx bx-check-circle text-xl text-coral-500" />Le suivi de chaque paiement</li>
          <li class="flex items-center gap-3"><i aria-hidden="true" class="bx bx-group text-xl text-coral-500" />Toute votre équipe sur le même compte</li>
        </ul>
      </div>
      <div class="mt-12 max-w-md rounded-2xl bg-white/95 p-5 text-neutral-900 shadow-2xl">
        <div class="mb-2 flex items-center justify-between text-sm">
          <b>Factures récentes</b><span class="text-neutral-400">Décembre 2026</span>
        </div>
        <div v-for="row in SAMPLE" :key="row.client" class="flex items-center justify-between border-t border-neutral-100 py-2.5 text-sm">
          <div>
            <div class="font-medium">{{ row.client }}</div>
            <div class="text-xs text-neutral-500">{{ row.date }}</div>
          </div>
          <div class="text-right">
            <div class="font-semibold">{{ row.amount }}</div>
            <span class="rounded-full px-2 py-0.5 text-[11px] font-semibold" :class="row.cls">{{ row.status }}</span>
          </div>
        </div>
      </div>
      <p class="mt-8 text-sm text-primary-200">© 2026 Facturly</p>
    </aside>

    <!-- Formulaire -->
    <main class="flex flex-col px-5 py-6 sm:px-10">
      <div class="flex items-center justify-between">
        <RouterLink to="/" class="lg:invisible"><BrandLogo /></RouterLink>
        <RouterLink to="/" class="hidden items-center gap-1 text-sm text-neutral-500 hover:text-neutral-800 sm:flex">
          <i aria-hidden="true" class="bx bx-left-arrow-alt text-lg" />Retour au site
        </RouterLink>
      </div>
      <div class="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
        <RouterView />
      </div>
    </main>
  </div>
</template>
