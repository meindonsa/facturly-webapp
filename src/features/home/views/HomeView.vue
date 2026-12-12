<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/core/stores/auth'
import { useOrganizationStore } from '@/core/stores/organization'
import { toApiError } from '@/core/http/errors'
import AppAlert from '@/shared/components/AppAlert.vue'
import AppButton from '@/shared/components/AppButton.vue'
import InvoiceStatusBadge from '@/features/invoices/components/InvoiceStatusBadge.vue'
import { formatDate, formatFCFA } from '@/shared/utils/format'
import type { Invoice } from '@/shared/types/invoice'
import RevenueChart from '../components/RevenueChart.vue'
import { homeApi, type OrganizationStats } from '../api'

const auth = useAuthStore()
const org = useOrganizationStore()

const stats = ref<OrganizationStats | null>(null)
const recent = ref<Invoice[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const year = ref<number | undefined>(undefined)

const today = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

async function load() {
  error.value = null
  try {
    const [s, r] = await Promise.all([homeApi.stats(year.value), homeApi.recentInvoices()])
    stats.value = s
    recent.value = r.data
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}
onMounted(load)

async function changeYear(e: Event) {
  year.value = Number((e.target as HTMLSelectElement).value)
  try {
    stats.value = await homeApi.stats(year.value)
  } catch (err) {
    error.value = toApiError(err).message
  }
}

/** Évolution en % par rapport à la période précédente (null si rien à comparer) */
function delta(current: number, previous: number): number | null {
  if (!previous) return null
  return Math.round(((current - previous) / previous) * 100)
}
const monthDelta = computed(() => (stats.value ? delta(stats.value.month.paidTotal, stats.value.month.previousPaidTotal) : null))
const yearDelta = computed(() => (stats.value ? delta(stats.value.total, stats.value.previousTotal) : null))
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
    <header class="mb-6 flex flex-wrap items-end justify-between gap-4 lg:mb-8">
      <div>
        <p class="text-sm text-neutral-500 first-letter:uppercase">{{ today }}</p>
        <h1 class="mt-1 text-2xl font-semibold tracking-tight">Bonjour {{ auth.user?.firstName }}</h1>
      </div>
      <AppButton v-if="org.isActive" icon="bx-plus" :to="{ name: 'invoice-new' }">Nouvelle facture</AppButton>
    </header>

    <AppAlert v-if="error" class="mb-5">{{ error }}</AppAlert>

    <!-- Chiffres clés -->
    <div class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <template v-if="loading">
        <div v-for="i in 4" :key="i" class="h-28 animate-pulse rounded-2xl bg-neutral-100" />
      </template>
      <template v-else-if="stats">
        <div class="col-span-2 rounded-2xl bg-navy-900 p-4 text-white sm:p-5 lg:col-span-1">
          <div class="text-sm text-primary-100">Encaissé ce mois</div>
          <div class="mt-2 text-2xl font-semibold tracking-tight">{{ formatFCFA(stats.month.paidTotal) }}</div>
          <div class="mt-1 text-sm text-primary-100">
            <template v-if="monthDelta !== null">
              <span :class="monthDelta >= 0 ? 'text-success-50' : 'text-coral-50'">{{ monthDelta >= 0 ? '+' : '' }}{{ monthDelta }} %</span> vs le mois dernier
            </template>
            <template v-else>{{ stats.month.paidCount }} facture{{ stats.month.paidCount > 1 ? 's' : '' }} payée{{ stats.month.paidCount > 1 ? 's' : '' }}</template>
          </div>
        </div>
        <RouterLink :to="{ name: 'invoices', query: { status: 'DRAFT' } }" class="rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-primary-200 sm:p-5">
          <div class="text-sm text-neutral-500">À encaisser</div>
          <div class="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{{ formatFCFA(stats.invoices.draft.total) }}</div>
          <div class="mt-1 text-sm text-neutral-500">{{ stats.invoices.draft.count }} brouillon{{ stats.invoices.draft.count > 1 ? 's' : '' }}</div>
        </RouterLink>
        <div class="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
          <div class="text-sm text-neutral-500">Créées ce mois</div>
          <div class="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{{ stats.month.created }}</div>
          <div class="mt-1 text-sm text-neutral-500">facture{{ stats.month.created > 1 ? 's' : '' }}</div>
        </div>
        <div class="col-span-2 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5 lg:col-span-1">
          <div class="text-sm text-neutral-500">Depuis le début</div>
          <div class="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{{ stats.invoices.paid.count }} payée{{ stats.invoices.paid.count > 1 ? 's' : '' }}</div>
          <div class="mt-1 text-sm text-neutral-500">{{ stats.invoices.cancelled.count }} annulée{{ stats.invoices.cancelled.count > 1 ? 's' : '' }}</div>
        </div>
      </template>
    </div>

    <div class="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <!-- Chiffre d'affaires -->
      <section class="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
        <div class="mb-8 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="font-semibold">Chiffre d’affaires</h2>
            <template v-if="stats">
              <div class="mt-2 text-2xl font-semibold tracking-tight">{{ formatFCFA(stats.total) }}</div>
              <div class="text-sm text-neutral-500">
                encaissés en {{ stats.year }}
                <template v-if="yearDelta !== null"> · {{ yearDelta >= 0 ? '+' : '' }}{{ yearDelta }} % vs {{ stats.year - 1 }}</template>
              </div>
            </template>
          </div>
          <select
            v-if="stats && stats.years.length > 1"
            class="h-9 rounded-lg border border-neutral-200 bg-white px-2 text-sm"
            aria-label="Année"
            :value="stats.year"
            @change="changeYear"
          >
            <option v-for="y in stats.years" :key="y" :value="y">{{ y }}</option>
          </select>
        </div>
        <div v-if="loading" class="h-56 animate-pulse rounded-lg bg-neutral-100" />
        <RevenueChart v-else-if="stats" :months="stats.months" :year="stats.year" :current-year="stats.currentYear" :current-month="stats.currentMonth" />
      </section>

      <!-- Dernières factures -->
      <section class="rounded-2xl border border-neutral-200 bg-white">
        <header class="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <h2 class="font-semibold">Dernières factures</h2>
          <RouterLink :to="{ name: 'invoices' }" class="text-sm font-medium text-primary-600 hover:underline">Tout voir</RouterLink>
        </header>
        <div v-if="loading" class="grid gap-3 p-5"><div v-for="i in 4" :key="i" class="h-10 animate-pulse rounded-lg bg-neutral-100" /></div>
        <p v-else-if="recent.length === 0" class="p-8 text-center text-sm text-neutral-400">Aucune facture pour le moment.</p>
        <ul v-else class="divide-y divide-neutral-100">
          <li v-for="inv in recent" :key="inv.id">
            <RouterLink :to="{ name: 'invoice', params: { id: inv.id } }" class="flex items-center gap-3 px-5 py-3 hover:bg-neutral-50">
              <div class="min-w-0 flex-1">
                <div class="truncate font-medium">{{ inv.clientName }}</div>
                <div class="text-sm text-neutral-500">{{ formatDate(inv.issueDate) }}</div>
              </div>
              <div class="text-right">
                <div class="font-medium whitespace-nowrap">{{ formatFCFA(inv.totalAmount) }}</div>
                <InvoiceStatusBadge :status="inv.status" />
              </div>
            </RouterLink>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
