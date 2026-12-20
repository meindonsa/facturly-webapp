<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import InvoiceStatusBadge from '@/features/invoices/components/InvoiceStatusBadge.vue'
import { formatFCFA } from '@/shared/utils/format'
import { HERO, PREVIEW_INVOICES, PREVIEW_KPIS } from '../content'

// Bannière (1er bloc du <main>) : accroche + e-mail d'inscription, ordinateur et téléphone d'illustration (données d'exemple)
const router = useRouter()
const email = ref('')
const start = () => {
  const value = email.value.trim()
  router.push({ name: 'register', query: value ? { email: value } : {} })
}
const NAV = ['bx-home-alt', 'bx-receipt', 'bx-buildings', 'bx-group', 'bx-user']
</script>

<template>
  <section aria-labelledby="hero-title" class="overflow-hidden bg-gradient-to-b from-primary-50 to-white">
    <div class="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:pt-14">
      <div class="lg:pb-16">
        <h1 id="hero-title" class="text-[2.15rem] leading-[1.1] font-bold tracking-tight text-navy-900 sm:text-5xl">
          {{ HERO.titleStart }}
          <span class="bg-[linear-gradient(transparent_62%,rgba(252,111,88,0.35)_62%)]">{{ HERO.titleAccent }}</span>{{ HERO.titleEnd }}
        </h1>
        <p class="mt-5 max-w-[470px] text-lg text-neutral-600">{{ HERO.text }}</p>
        <form class="mt-8 flex max-w-[470px] flex-col gap-2 sm:flex-row sm:rounded-xl sm:border sm:border-neutral-200 sm:bg-white sm:p-1.5 sm:shadow-sm" @submit.prevent="start">
          <label for="hero-email" class="sr-only">Votre adresse e-mail</label>
          <input
            id="hero-email"
            v-model="email"
            type="email"
            autocomplete="email"
            placeholder="votre@email.com"
            class="h-12 w-full min-w-0 shrink-0 rounded-lg sm:flex-1 border border-neutral-200 bg-white px-4 text-[15px] outline-none focus:border-primary-600 sm:border-0"
          />
          <button type="submit" class="inline-flex h-12 items-center justify-center rounded-lg bg-coral-500 px-5 font-medium whitespace-nowrap text-white hover:brightness-95">
            Commencer gratuitement
          </button>
        </form>
        <p class="mt-3 text-sm text-neutral-500">
          Déjà inscrit ?
          <RouterLink :to="{ name: 'login' }" class="font-medium text-primary-600 hover:underline">Se connecter</RouterLink>
        </p>
      </div>

      <!-- Illustration : ordinateur (grand écran) et téléphone -->
      <div aria-hidden="true" class="relative mx-auto h-[400px] w-full max-w-[540px] lg:h-[440px]">
        <div class="absolute top-2 right-0 hidden w-[480px] rounded-t-[14px] bg-navy-900 px-3 pt-3 xl:w-[520px] lg:block">
          <div class="flex h-[320px] overflow-hidden rounded-t-md bg-white text-[0.78rem]">
            <div class="flex w-11 flex-col items-center gap-3 bg-navy-900 pt-4 text-lg text-primary-200">
              <i v-for="(icon, i) in NAV" :key="icon" class="bx" :class="[icon, i === 0 && 'text-white']" />
            </div>
            <div class="flex-1 p-4 pl-[150px] xl:pl-[160px]">
              <div class="text-sm font-semibold text-navy-900">Bonjour {{ PREVIEW_KPIS.firstName }}</div>
              <div class="mt-3 grid grid-cols-[1.6fr_1fr_1fr] gap-2 whitespace-nowrap">
                <div class="rounded-lg border border-neutral-200 px-2.5 py-2"><div class="text-neutral-500">Payé ce mois</div><b class="block text-[0.8rem]">{{ formatFCFA(PREVIEW_KPIS.paidThisMonth) }}</b></div>
                <div class="rounded-lg border border-neutral-200 px-2.5 py-2"><div class="text-neutral-500">Brouillons</div><b class="block text-[0.8rem]">{{ PREVIEW_KPIS.drafts }}</b></div>
                <div class="rounded-lg border border-neutral-200 px-2.5 py-2"><div class="text-neutral-500">Factures</div><b class="block text-[0.8rem]">{{ PREVIEW_KPIS.invoices }}</b></div>
              </div>
              <div class="mt-3 rounded-lg border border-neutral-200 p-3">
                <div class="text-neutral-500">Chiffre d’affaires</div>
                <div class="mt-2 flex h-28 items-end gap-1.5">
                  <i v-for="(h, i) in PREVIEW_KPIS.revenue" :key="i" class="flex-1 rounded-t-[3px]" :class="i === PREVIEW_KPIS.revenue.length - 1 ? 'bg-primary-600' : 'bg-primary-100'" :style="{ height: `${h}%` }" />
                </div>
              </div>
            </div>
          </div>
          <div class="absolute -right-7 -bottom-3.5 -left-7 h-3.5 rounded-b-xl bg-neutral-300" />
        </div>

        <div class="absolute bottom-0 left-1/2 h-[400px] w-[200px] -translate-x-1/2 rounded-[32px] bg-neutral-900 p-2.5 shadow-[0_30px_60px_rgba(4,44,83,0.3)] lg:left-0 lg:translate-x-0">
          <div class="h-full overflow-hidden rounded-[24px] bg-white px-3.5 pt-6 pb-3.5 text-[0.72rem]">
            <div class="text-sm font-semibold text-navy-900">Factures</div>
            <div class="mt-3 grid gap-2">
              <div v-for="inv in PREVIEW_INVOICES" :key="inv.client" class="rounded-lg border border-neutral-200 px-2.5 py-2">
                <div class="flex items-center justify-between gap-1"><b class="truncate">{{ inv.client }}</b></div>
                <div class="mt-1 flex items-center justify-between text-neutral-500">{{ inv.date }}<InvoiceStatusBadge :status="inv.status" class="!px-2 !text-[0.65rem]" /></div>
              </div>
            </div>
            <div class="mt-3 flex items-center justify-center gap-1 rounded-lg bg-coral-500 py-2 font-semibold text-white"><i class="bx bx-plus text-sm" />Nouvelle facture</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
