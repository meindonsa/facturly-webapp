<script setup lang="ts">
import InvoiceStatusBadge from '@/features/invoices/components/InvoiceStatusBadge.vue'
import { formatFCFA } from '@/shared/utils/format'
import { PREVIEW_INVOICES, PREVIEW_KPIS } from '../content'

// Aperçu illustratif de l'écran Factures (données d'exemple, non interactif)
const NAV = [
  { label: 'Accueil', icon: 'bx-home-alt' },
  { label: 'Factures', icon: 'bx-receipt', on: true },
  { label: 'Organisation', icon: 'bx-buildings' },
  { label: 'Équipe', icon: 'bx-group' },
  { label: 'Profil', icon: 'bx-user' },
]
</script>

<template>
  <div class="overflow-hidden rounded-2xl bg-white text-left text-neutral-900 shadow-[0_40px_80px_rgba(4,44,83,0.35)]" aria-hidden="true">
    <div class="flex h-9 items-center gap-1.5 bg-neutral-100 px-3.5">
      <i v-for="i in 3" :key="i" class="size-2.5 rounded-full bg-neutral-300" />
      <span class="ml-4 rounded-md bg-white px-3.5 py-0.5 text-xs text-neutral-500">facturly.com/app/invoices</span>
    </div>
    <div class="grid text-sm md:grid-cols-[190px_minmax(0,1fr)]">
      <div class="hidden border-r border-neutral-200 bg-neutral-50 px-3 py-4 md:block">
        <div class="mb-5 flex items-center gap-2 px-1.5 font-semibold"><img src="/logo.svg" alt="" width="26" height="26" />Facturly</div>
        <div v-for="n in NAV" :key="n.label" class="mb-0.5 flex items-center gap-2 rounded-lg px-2.5 py-2" :class="n.on ? 'bg-primary-50 font-medium text-primary-600' : 'text-neutral-600'">
          <i class="bx text-lg" :class="n.icon" />{{ n.label }}
        </div>
      </div>
      <div class="p-4 sm:p-6">
        <div class="flex items-center justify-between">
          <span class="text-lg font-semibold">Factures</span>
          <span class="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-medium text-white"><i class="bx bx-plus" />Nouvelle facture</span>
        </div>
        <div class="my-4 grid grid-cols-2 gap-3 lg:grid-cols-[1fr_1fr_1fr_1.4fr]">
          <div class="rounded-xl border border-neutral-200 px-3.5 py-3"><div class="text-xs text-neutral-500">Encaissé en décembre</div><div class="mt-0.5 font-semibold sm:text-lg">{{ formatFCFA(PREVIEW_KPIS.paidThisMonth) }}</div></div>
          <div class="rounded-xl border border-neutral-200 px-3.5 py-3"><div class="text-xs text-neutral-500">Brouillons</div><div class="mt-0.5 font-semibold sm:text-lg">{{ PREVIEW_KPIS.drafts }}</div></div>
          <div class="hidden rounded-xl border border-neutral-200 px-3.5 py-3 lg:block"><div class="text-xs text-neutral-500">Factures du mois</div><div class="mt-0.5 text-lg font-semibold">{{ PREVIEW_KPIS.invoicesThisMonth }}</div></div>
          <div class="col-span-2 rounded-xl border border-neutral-200 px-3.5 py-3 lg:col-span-1">
            <div class="text-xs text-neutral-500">Chiffre d’affaires 2026</div>
            <div class="mt-1 flex h-10 items-end gap-[2px]">
              <i v-for="(h, i) in PREVIEW_KPIS.revenue" :key="i" class="flex-1 rounded-t-[3px]" :class="i === PREVIEW_KPIS.revenue.length - 1 ? 'bg-primary-600' : 'bg-primary-100'" :style="{ height: `${h}%` }" />
            </div>
          </div>
        </div>
        <table class="w-full">
          <thead>
            <tr class="border-b border-neutral-200 text-left text-[11px] tracking-wide text-neutral-400 uppercase">
              <th class="py-2 pr-2 font-medium">Numéro</th><th class="hidden py-2 pr-2 font-medium sm:table-cell">Client</th><th class="hidden py-2 pr-2 font-medium lg:table-cell">Date</th><th class="py-2 pr-2 text-right font-medium">Montant</th><th class="py-2 font-medium">Statut</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="inv in PREVIEW_INVOICES" :key="inv.number" class="border-b border-neutral-100 last:border-0">
              <td class="py-2.5 pr-2 font-semibold">{{ inv.number }}</td>
              <td class="hidden py-2.5 pr-2 sm:table-cell">{{ inv.client }}</td>
              <td class="hidden py-2.5 pr-2 lg:table-cell">{{ inv.date }}</td>
              <td class="py-2.5 pr-2 text-right whitespace-nowrap">{{ formatFCFA(inv.amount) }}</td>
              <td class="py-2.5"><InvoiceStatusBadge :status="inv.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
