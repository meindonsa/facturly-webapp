<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useInvoicesStore } from '../store'
import { useOrganizationStore } from '@/core/stores/organization'
import { formatDate, formatFCFA } from '@/shared/utils/format'
import type { InvoiceStatus } from '@/shared/types/invoice'
import InvoiceStatusBadge from '../components/InvoiceStatusBadge.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppAlert from '@/shared/components/AppAlert.vue'

// Design C : liste au milieu, facture ou formulaire à droite (une seule colonne à la fois sur mobile)
const store = useInvoicesStore()
const org = useOrganizationStore()
const route = useRoute()

const paneOpen = computed(() => route.name !== 'invoices')
const selectedId = computed(() => (typeof route.params.id === 'string' ? route.params.id : null))
const canCreate = computed(() => org.isActive)

const FILTERS: Array<{ label: string; value: InvoiceStatus | null }> = [
  { label: 'Toutes', value: null },
  { label: 'Brouillons', value: 'DRAFT' },
  { label: 'Payées', value: 'PAID' },
  { label: 'Annulées', value: 'CANCELLED' },
]

onMounted(() => {
  // Lien depuis l'accueil (ex. « Reste à payer » → ?status=DRAFT) : le changement de filtre relance la liste
  const wanted = FILTERS.find((f) => f.value && f.value === route.query.status)?.value
  if (wanted && wanted !== store.status) store.status = wanted
  else if (!store.loaded) void store.fetch()
})
</script>

<template>
  <div class="lg:grid lg:h-full lg:grid-cols-[400px_minmax(0,1fr)]">
    <!-- Liste -->
    <section class="flex min-h-0 flex-col border-neutral-200 bg-white lg:border-r" :class="paneOpen && 'hidden lg:flex'">
      <div class="px-5 pt-5 pb-3">
        <div class="flex items-center justify-between">
          <h1 class="text-[1.35rem] font-semibold tracking-tight">Factures</h1>
          <AppButton
            v-if="canCreate"
            :to="{ name: 'invoice-new' }"
            icon="bx-plus"
            class="hidden !h-10 !px-4 lg:inline-flex"
          >
            Nouvelle
          </AppButton>
          <AppButton v-else icon="bx-plus" disabled class="hidden !h-10 !px-4 lg:inline-flex" title="Votre organisation doit être active pour créer une facture">
            Nouvelle
          </AppButton>
        </div>
        <label class="mt-4 flex h-10 items-center gap-2 rounded-lg border border-neutral-200 px-3 focus-within:border-primary-600">
          <i aria-hidden="true" class="bx bx-search text-lg text-neutral-400" />
          <input v-model.trim="store.search" type="search" placeholder="Client ou numéro" aria-label="Rechercher une facture" class="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-neutral-400" />
        </label>
        <div class="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          <button
            v-for="f in FILTERS"
            :key="f.label"
            class="rounded-full border px-3 py-1 text-[13px] whitespace-nowrap transition"
            :class="store.status === f.value ? 'border-navy-800 bg-navy-800 text-white' : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50'"
            :aria-pressed="store.status === f.value"
            @click="store.status = f.value"
          >
            {{ f.label }}
          </button>
        </div>
      </div>

      <div class="relative min-h-0 flex-1 overflow-y-auto pb-20 lg:pb-0">
        <div v-if="store.loading && !store.loaded" class="space-y-px">
          <div v-for="i in 6" :key="i" class="h-[72px] animate-pulse border-t border-neutral-100 bg-neutral-50" />
        </div>
        <div v-else-if="store.error" class="p-5">
          <AppAlert>
            {{ store.error }}
            <button class="mt-1 block font-medium underline" @click="store.fetch()">Réessayer</button>
          </AppAlert>
        </div>
        <p v-else-if="store.items.length === 0" class="px-5 py-12 text-center text-sm text-neutral-400">
          {{ store.isEmpty ? 'Aucune facture pour le moment' : 'Aucune facture ne correspond' }}
        </p>
        <template v-else>
          <RouterLink
            v-for="inv in store.items"
            :key="inv.id"
            :to="{ name: 'invoice', params: { id: inv.id } }"
            class="block border-t border-neutral-100 px-5 py-3.5 transition hover:bg-neutral-50"
            :class="selectedId === inv.id && '!bg-primary-50 shadow-[inset_3px_0_0_var(--color-primary-600)]'"
          >
            <div class="flex items-center justify-between gap-3">
              <b class="truncate font-semibold">{{ inv.clientName }}</b>
              <span class="font-semibold whitespace-nowrap">{{ formatFCFA(inv.totalAmount) }}</span>
            </div>
            <div class="mt-1 flex items-center justify-between gap-3 text-[13px] text-neutral-500">
              <span class="truncate">{{ inv.number }} · {{ formatDate(inv.issueDate) }}</span>
              <InvoiceStatusBadge :status="inv.status" />
            </div>
          </RouterLink>
        </template>
        <div v-if="store.loading && store.loaded" class="absolute inset-x-0 top-0 h-0.5 animate-pulse bg-primary-400" />
      </div>

      <div v-if="store.totalPages > 1" class="mb-16 flex items-center justify-between border-t border-neutral-100 px-5 py-2.5 text-[13px] text-neutral-500 lg:mb-0">
        <span>{{ store.total }} factures · page {{ store.page }} sur {{ store.totalPages }}</span>
        <span class="flex gap-1">
          <button class="grid size-8 place-items-center rounded-lg border border-neutral-200 disabled:opacity-40" :disabled="store.page <= 1" aria-label="Page précédente" @click="store.goTo(store.page - 1)">
            <i aria-hidden="true" class="bx bx-chevron-left text-lg" />
          </button>
          <button class="grid size-8 place-items-center rounded-lg border border-neutral-200 disabled:opacity-40" :disabled="store.page >= store.totalPages" aria-label="Page suivante" @click="store.goTo(store.page + 1)">
            <i aria-hidden="true" class="bx bx-chevron-right text-lg" />
          </button>
        </span>
      </div>

      <!-- Création sur mobile -->
      <RouterLink
        v-if="canCreate"
        :to="{ name: 'invoice-new' }"
        class="fixed right-4 bottom-20 z-10 grid size-14 place-items-center rounded-2xl bg-primary-600 text-3xl text-white shadow-lg lg:hidden"
        aria-label="Nouvelle facture"
      >
        <i aria-hidden="true" class="bx bx-plus" />
      </RouterLink>
    </section>

    <!-- Panneau de droite -->
    <section class="min-h-0 lg:overflow-y-auto" :class="!paneOpen && 'hidden lg:block'">
      <RouterView :key="route.fullPath" />
    </section>
  </div>
</template>
