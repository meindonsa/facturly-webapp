<script setup lang="ts">
import { computed } from 'vue'
import type { Invoice } from '@/shared/types/invoice'
import type { Organization } from '@/shared/types/organization'
import { formatDate, formatFCFA, formatTime } from '@/shared/utils/format'

// La facture telle qu'elle sera remise au client
const props = defineProps<{ invoice: Invoice; organization: Organization | null }>()

const initials = computed(() =>
  (props.organization?.name ?? '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join(''),
)
const orgContact = computed(() => [props.organization?.address, props.organization?.phone].filter(Boolean).join(' · '))
const statusLine = computed(() => {
  const i = props.invoice
  if (i.status === 'PAID' && i.paidAt) return { label: 'Payée', detail: `le ${formatDate(i.paidAt)} à ${formatTime(i.paidAt)}` }
  if (i.status === 'CANCELLED') return { label: 'Annulée', detail: `le ${formatDate(i.updatedAt)}` }
  return { label: 'Brouillon', detail: `créée le ${formatDate(i.createdAt)} à ${formatTime(i.createdAt)}` }
})
</script>

<template>
  <article class="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-8">
    <header class="flex flex-col gap-4 border-b border-neutral-100 pb-5 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex items-center gap-3">
        <img v-if="organization?.logoUrl" :src="organization.logoUrl" alt="" class="size-12 rounded-xl object-cover" />
        <div v-else class="grid size-12 place-items-center rounded-xl bg-coral-50 font-bold text-coral-500">{{ initials }}</div>
        <div>
          <div class="text-[1.05rem] font-semibold">{{ organization?.name }}</div>
          <div v-if="orgContact" class="text-sm text-neutral-500">{{ orgContact }}</div>
        </div>
      </div>
      <div class="sm:text-right">
        <div class="text-sm text-neutral-500">Facture</div>
        <div class="text-[1.05rem] font-semibold">{{ invoice.number }}</div>
        <div class="text-sm text-neutral-500">Émise le {{ formatDate(invoice.issueDate) }}</div>
      </div>
    </header>

    <div class="grid gap-5 py-5 text-sm text-neutral-600 sm:grid-cols-2">
      <div>
        Facturé à
        <div class="text-[15px] font-semibold text-neutral-900">{{ invoice.clientName }}</div>
        <div v-if="invoice.clientPhone">{{ invoice.clientPhone }}</div>
        <div v-if="invoice.clientEmail">{{ invoice.clientEmail }}</div>
        <div v-if="invoice.clientAddress">{{ invoice.clientAddress }}</div>
      </div>
      <div>
        Statut
        <div class="text-[15px] font-semibold text-neutral-900">{{ statusLine.label }}</div>
        <div>{{ statusLine.detail }}</div>
      </div>
    </div>

    <!-- Tableau (PC) -->
    <table class="hidden w-full text-[15px] sm:table">
      <thead>
        <tr class="border-b border-neutral-200 text-left text-xs tracking-wide text-neutral-400 uppercase">
          <th class="py-2 font-medium">Article</th>
          <th class="py-2 text-right font-medium">Qté</th>
          <th class="py-2 text-right font-medium">Prix unitaire</th>
          <th class="py-2 text-right font-medium">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in invoice.items" :key="item.id" class="border-b border-neutral-100">
          <td class="py-3 pr-4">{{ item.description }}</td>
          <td class="py-3 text-right">{{ item.quantity }}</td>
          <td class="py-3 text-right whitespace-nowrap">{{ formatFCFA(item.unitPrice) }}</td>
          <td class="py-3 text-right whitespace-nowrap">{{ formatFCFA(item.totalPrice) }}</td>
        </tr>
      </tbody>
    </table>
    <!-- Liste (mobile) -->
    <ul class="sm:hidden">
      <li v-for="item in invoice.items" :key="item.id" class="flex justify-between gap-3 border-t border-neutral-100 py-3 text-[15px]">
        <div>
          {{ item.description }}
          <div class="text-[13px] text-neutral-500">{{ item.quantity }} × {{ formatFCFA(item.unitPrice) }}</div>
        </div>
        <b class="font-semibold whitespace-nowrap">{{ formatFCFA(item.totalPrice) }}</b>
      </li>
    </ul>

    <div class="mt-3 ml-auto space-y-1 text-[15px] sm:w-80">
      <div class="flex justify-between py-1 text-neutral-600">
        <span>Sous-total ({{ invoice.totalProduct }} article{{ invoice.totalProduct > 1 ? 's' : '' }})</span>
        <span>{{ formatFCFA(invoice.totalProductAmount) }}</span>
      </div>
      <div class="flex justify-between py-1 text-neutral-600">
        <span>Livraison</span><span>{{ formatFCFA(invoice.deliveryAmount) }}</span>
      </div>
      <div class="mt-1.5 flex justify-between rounded-lg bg-primary-50 px-3.5 py-3 text-base font-bold text-primary-800">
        <span>Total</span><span>{{ formatFCFA(invoice.totalAmount) }}</span>
      </div>
    </div>
  </article>
</template>
