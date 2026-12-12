<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Invoice } from '@/shared/types/invoice'
import { useOrganizationStore } from '@/core/stores/organization'
import { toApiError } from '@/core/http/errors'
import { formatFCFA } from '@/shared/utils/format'
import { invoicesApi } from '../api'
import { useInvoiceActions } from '../composables/useInvoiceActions'
import InvoiceDocument from '../components/InvoiceDocument.vue'
import InvoiceStatusBadge from '../components/InvoiceStatusBadge.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppAlert from '@/shared/components/AppAlert.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'

const props = defineProps<{ id: string }>()
const org = useOrganizationStore()

const invoice = ref<Invoice | null>(null)
const loading = ref(true)
const loadError = ref<string | null>(null)
const menuOpen = ref(false)
const { can, pending, running, error, ask, confirm, dismiss } = useInvoiceActions(invoice)

async function load() {
  loading.value = true
  loadError.value = null
  try {
    invoice.value = await invoicesApi.get(props.id)
  } catch (e) {
    loadError.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}
onMounted(load)

// PDF : impression du document seul (voir @media print dans main.css). Le titre de la page devient
// le nom de fichier proposé par « Enregistrer au format PDF ».
function downloadPdf() {
  menuOpen.value = false
  if (!invoice.value) return
  const previous = document.title
  document.title = `Facture ${invoice.value.number}`
  window.addEventListener('afterprint', () => (document.title = previous), { once: true })
  window.print()
}

function askFromMenu(action: 'cancel' | 'delete') {
  menuOpen.value = false
  ask(action)
}

const DIALOGS = {
  pay: { title: 'Marquer cette facture comme payée ?', label: 'Marquer payée', tone: 'success', icon: 'bx-check-circle', text: 'La date de paiement sera enregistrée. Une facture payée ne peut plus être modifiée ni annulée.' },
  cancel: { title: 'Annuler cette facture ?', label: 'Annuler la facture', tone: 'danger', icon: 'bx-x-circle', text: 'Elle restera visible avec le statut « Annulée » et ne pourra plus être modifiée ni payée.' },
  delete: { title: 'Supprimer cette facture ?', label: 'Supprimer', tone: 'danger', icon: 'bx-trash', text: 'Elle disparaîtra de votre liste de factures.' },
} as const
</script>

<template>
  <div class="min-h-dvh bg-neutral-50 lg:min-h-0">
    <!-- Barre du haut (mobile) -->
    <header class="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-neutral-200 bg-white px-2 lg:hidden">
      <RouterLink :to="{ name: 'invoices' }" class="grid size-10 place-items-center text-2xl" aria-label="Retour à la liste"><i aria-hidden="true" class="bx bx-left-arrow-alt" /></RouterLink>
      <span class="flex-1 truncate font-semibold">{{ invoice?.number ?? 'Facture' }}</span>
      <div v-if="invoice" class="relative">
        <button class="grid size-10 place-items-center text-2xl" aria-label="Autres actions" @click="menuOpen = !menuOpen"><i aria-hidden="true" class="bx bx-dots-vertical-rounded" /></button>
        <div v-if="menuOpen" class="fixed inset-0 z-20" @click="menuOpen = false" />
        <div v-if="menuOpen" class="absolute top-11 right-1 z-30 w-56 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl">
          <button class="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left hover:bg-neutral-50" @click="downloadPdf">
            <i aria-hidden="true" class="bx bx-download text-lg" />Télécharger en PDF
          </button>
          <button v-if="can.cancel" class="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-danger-700 hover:bg-danger-50" @click="askFromMenu('cancel')">
            <i aria-hidden="true" class="bx bx-x-circle text-lg" />Annuler la facture
          </button>
          <button v-if="can.delete" class="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-danger-700 hover:bg-danger-50" @click="askFromMenu('delete')">
            <i aria-hidden="true" class="bx bx-trash text-lg" />Supprimer
          </button>
        </div>
      </div>
    </header>

    <div class="px-4 py-5 pb-28 lg:px-9 lg:py-7 lg:pb-10">
      <div v-if="loading" class="max-w-3xl space-y-4">
        <div class="h-9 w-64 animate-pulse rounded-lg bg-neutral-200" />
        <div class="h-[420px] animate-pulse rounded-2xl bg-neutral-100" />
      </div>
      <AppAlert v-else-if="loadError">
        {{ loadError }}
        <button class="mt-1 block font-medium underline" @click="load">Réessayer</button>
      </AppAlert>

      <template v-else-if="invoice">
        <!-- En-tête et actions (PC) -->
        <div class="hidden flex-wrap items-center justify-between gap-3 lg:flex">
          <h2 class="flex items-center gap-3 text-[1.35rem] font-semibold tracking-tight">
            {{ invoice.number }} <InvoiceStatusBadge :status="invoice.status" />
          </h2>
          <div class="flex flex-wrap gap-2">
            <AppButton v-if="can.edit" variant="outline" icon="bx-pencil" :to="{ name: 'invoice-edit', params: { id: invoice.id } }">Modifier</AppButton>
            <AppButton v-if="can.pay" icon="bx-check-circle" class="!bg-success-700" @click="ask('pay')">Marquer payée</AppButton>
            <AppButton v-if="can.cancel" variant="outline" icon="bx-x-circle" class="!text-danger-700" @click="ask('cancel')">Annuler</AppButton>
            <AppButton variant="outline" icon="bx-download" @click="downloadPdf">PDF</AppButton>
            <AppButton v-if="can.delete" variant="outline" icon="bx-trash" class="!px-3 !text-danger-700" aria-label="Supprimer" title="Supprimer" @click="ask('delete')" />
          </div>
        </div>

        <!-- Résumé (mobile) -->
        <div class="mb-4 rounded-2xl border border-neutral-200 bg-white p-4 lg:hidden">
          <div class="flex items-center justify-between gap-3">
            <span class="truncate text-neutral-500">{{ invoice.clientName }}</span>
            <InvoiceStatusBadge :status="invoice.status" />
          </div>
          <div class="mt-1.5 text-[1.7rem] font-bold tracking-tight">{{ formatFCFA(invoice.totalAmount) }}</div>
        </div>

        <AppAlert v-if="error" class="mt-4 max-w-3xl">{{ error }}</AppAlert>

        <div class="max-w-3xl lg:mt-5">
          <div class="invoice-print"><InvoiceDocument :invoice="invoice" :organization="org.organization" /></div>
          <p v-if="invoice.status === 'DRAFT'" class="mt-4 flex items-start gap-2.5 rounded-xl bg-neutral-100 px-4 py-3 text-sm text-neutral-600">
            <i aria-hidden="true" class="bx bx-info-circle mt-px text-lg" />Un brouillon reste modifiable. Une fois payée, la facture ne peut plus être modifiée ni annulée.
          </p>
        </div>

        <!-- Actions principales (mobile) -->
        <div v-if="can.edit || can.pay" class="fixed inset-x-0 bottom-0 z-10 flex gap-2 border-t border-neutral-200 bg-white px-4 pt-3 pb-5 lg:hidden">
          <AppButton v-if="can.edit" variant="outline" icon="bx-pencil" class="flex-1" :to="{ name: 'invoice-edit', params: { id: invoice.id } }">Modifier</AppButton>
          <AppButton v-if="can.pay" icon="bx-check-circle" class="flex-1 !bg-success-700" @click="ask('pay')">Marquer payée</AppButton>
        </div>
      </template>
    </div>

    <ConfirmDialog
      v-if="pending && invoice"
      :title="DIALOGS[pending].title"
      :confirm-label="DIALOGS[pending].label"
      :tone="DIALOGS[pending].tone"
      :icon="DIALOGS[pending].icon"
      :loading="running"
      @confirm="confirm"
      @cancel="dismiss"
    >
      {{ DIALOGS[pending].text }}
      <div class="mt-4 flex justify-between gap-3 rounded-xl bg-neutral-50 px-4 py-3 text-neutral-900">
        <span class="truncate">{{ invoice.clientName }} · {{ invoice.number }}</span>
        <b class="whitespace-nowrap">{{ formatFCFA(invoice.totalAmount) }}</b>
      </div>
    </ConfirmDialog>
  </div>
</template>
