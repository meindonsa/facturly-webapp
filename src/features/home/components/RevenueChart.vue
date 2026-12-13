<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatFCFA } from '@/shared/utils/format'

// Chiffre d'affaires mensuel (factures payées) : une seule série, une seule teinte
const props = defineProps<{ months: number[]; year: number; currentYear: number; currentMonth: number }>()

const LABELS = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.']
const FULL = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

/** Graduation « ronde » au-dessus du maximum : 1, 2 ou 5 × 10^n */
const scaleMax = computed(() => {
  const max = Math.max(...props.months, 0)
  if (max === 0) return 100_000
  const pow = 10 ** Math.floor(Math.log10(max))
  return ([1, 2, 2.5, 5, 10].find((m) => m * pow >= max) ?? 10) * pow
})
const ticks = computed(() => [0, 0.5, 1].map((r) => r * scaleMax.value))

function short(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} M`
  if (n >= 1000) return `${Math.round(n / 1000)} k`
  return String(n)
}

/** Mois encore à venir : pas de barre, pour ne pas les confondre avec un mois à zéro */
const isFuture = (i: number) => props.year > props.currentYear || (props.year === props.currentYear && i + 1 > props.currentMonth)
const isCurrent = (i: number) => props.year === props.currentYear && i + 1 === props.currentMonth

const hovered = ref<number | null>(null)
</script>

<template>
  <div class="relative">
    <div class="flex h-56 gap-2 sm:gap-3" aria-hidden="true">
      <!-- Axe des valeurs -->
      <div class="relative w-10 shrink-0 text-right text-[11px] text-neutral-400" aria-hidden="true">
        <span v-for="t in ticks" :key="t" class="absolute right-0 -translate-y-1/2" :style="{ bottom: `${(t / scaleMax) * 100}%` }">{{ short(t) }}</span>
      </div>
      <div class="relative flex-1">
        <!-- Grille discrète -->
        <div v-for="t in ticks" :key="t" class="absolute inset-x-0 border-t" :class="t === 0 ? 'border-neutral-300' : 'border-dashed border-neutral-100'" :style="{ bottom: `${(t / scaleMax) * 100}%` }" aria-hidden="true" />
        <div class="absolute inset-0 grid grid-cols-12 gap-[2px]">
          <div
            v-for="(v, i) in months"
            :key="i"
            class="relative flex h-full items-end justify-center"
            @mouseenter="hovered = i"
            @mouseleave="hovered = null"
          >
            <div
              v-if="!isFuture(i) && v > 0"
              class="w-full max-w-6 rounded-t-[4px] transition-colors"
              :class="hovered === i || isCurrent(i) ? 'bg-primary-600' : 'bg-primary-200'"
              :style="{ height: `${(v / scaleMax) * 100}%` }"
            />
            <!-- Infobulle -->
            <div
              v-if="hovered === i && !isFuture(i)"
              class="pointer-events-none absolute z-10 -translate-y-2 rounded-lg bg-navy-900 px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg"
              :style="{ bottom: `${(v / scaleMax) * 100}%` }"
            >
              <div class="text-primary-100 capitalize">{{ FULL[i] }} {{ year }}</div>
              <div class="font-semibold">{{ formatFCFA(v) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="mt-2 flex gap-2 pl-12 sm:gap-3" aria-hidden="true">
      <div class="grid flex-1 grid-cols-12 gap-[2px] text-center text-[11px] text-neutral-400">
        <span v-for="(l, i) in LABELS" :key="l" :class="isCurrent(i) && 'font-semibold text-neutral-700'">
          <span class="hidden sm:inline">{{ l }}</span><span class="sm:hidden">{{ l[0] }}</span>
        </span>
      </div>
    </div>

    <!-- Vue tableau pour les lecteurs d'écran -->
    <table class="sr-only">
      <caption>Chiffre d’affaires mensuel {{ year }}</caption>
      <thead><tr><th scope="col">Mois</th><th scope="col">Montant encaissé</th></tr></thead>
      <tbody>
        <tr v-for="(v, i) in months" :key="i"><th scope="row">{{ FULL[i] }}</th><td>{{ isFuture(i) ? '—' : formatFCFA(v) }}</td></tr>
      </tbody>
    </table>
  </div>
</template>
