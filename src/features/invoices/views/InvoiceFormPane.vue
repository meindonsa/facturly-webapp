<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Invoice, InvoiceInput } from '@/shared/types/invoice'
import { useOrganizationStore } from '@/core/stores/organization'
import { toApiError } from '@/core/http/errors'
import { formatFCFA } from '@/shared/utils/format'
import { invoicesApi } from '../api'
import { useInvoicesStore } from '../store'
import AppInput from '@/shared/components/AppInput.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppAlert from '@/shared/components/AppAlert.vue'
import MoneyInput from '@/shared/components/MoneyInput.vue'

// Création (sans id) ou modification d'un brouillon (avec id) : même formulaire
const props = defineProps<{ id?: string }>()
const router = useRouter()
const org = useOrganizationStore()
const store = useInvoicesStore()

interface Line {
  key: number
  id?: string
  description: string
  quantity: number | null
  unitPrice: number | null
}

let nextKey = 0
const newLine = (): Line => ({ key: nextKey++, description: '', quantity: 1, unitPrice: null })

const form = reactive({
  clientName: '',
  clientPhone: '',
  clientEmail: '',
  clientAddress: '',
  deliveryAmount: null as number | null,
  lines: [newLine()] as Line[],
})
const original = ref<Invoice | null>(null)
const loading = ref(!!props.id)
const loadError = ref<string | null>(null)
const saving = ref(false)
const error = ref<string | null>(null)
const submitted = ref(false)

const isEdit = computed(() => !!props.id)
const notEditable = computed(() => isEdit.value && original.value && original.value.status !== 'DRAFT')
const blocked = computed(() => !isEdit.value && !org.isActive)

const lineTotal = (l: Line) => (l.quantity ?? 0) * (l.unitPrice ?? 0)
const totals = computed(() => {
  const count = form.lines.reduce((s, l) => s + (l.quantity ?? 0), 0)
  const sub = form.lines.reduce((s, l) => s + lineTotal(l), 0)
  const delivery = form.deliveryAmount ?? 0
  return { count, sub, delivery, total: sub + delivery }
})

// Validation affichée après la première tentative d'enregistrement
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const errors = computed(() => ({
  clientName: !form.clientName ? 'Le nom du client est requis.' : null,
  clientEmail: form.clientEmail && !EMAIL_RE.test(form.clientEmail) ? 'Adresse e-mail invalide.' : null,
  lines: form.lines.map((l) => ({
    description: !l.description.trim(),
    quantity: !l.quantity || l.quantity < 1,
    unitPrice: l.unitPrice === null,
  })),
}))
const valid = computed(
  () =>
    !errors.value.clientName &&
    !errors.value.clientEmail &&
    errors.value.lines.every((e) => !e.description && !e.quantity && !e.unitPrice),
)

async function load() {
  if (!props.id) return
  loading.value = true
  loadError.value = null
  try {
    const inv = await invoicesApi.get(props.id)
    original.value = inv
    Object.assign(form, {
      clientName: inv.clientName,
      clientPhone: inv.clientPhone ?? '',
      clientEmail: inv.clientEmail ?? '',
      clientAddress: inv.clientAddress ?? '',
      deliveryAmount: inv.deliveryAmount,
      lines: inv.items.map((i) => ({ key: nextKey++, id: i.id, description: i.description, quantity: i.quantity, unitPrice: i.unitPrice })),
    })
  } catch (e) {
    loadError.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}
onMounted(load)

async function addLine() {
  form.lines.push(newLine())
  await nextTick()
  document.querySelector<HTMLInputElement>(`#desc-${form.lines.at(-1)?.key}`)?.focus()
}

function removeLine(key: number) {
  if (form.lines.length > 1) form.lines = form.lines.filter((l) => l.key !== key)
}

function onQuantity(line: Line, e: Event) {
  const el = e.target as HTMLInputElement
  const digits = el.value.replace(/\D/g, '').slice(0, 6)
  line.quantity = digits ? Number(digits) : null
  el.value = digits
}

function payload(): InvoiceInput {
  return {
    clientName: form.clientName,
    // Champs facultatifs : jamais envoyés vides (l'API valide le format de l'e-mail)
    ...(form.clientPhone && { clientPhone: form.clientPhone }),
    ...(form.clientEmail && { clientEmail: form.clientEmail }),
    ...(form.clientAddress && { clientAddress: form.clientAddress }),
    deliveryAmount: form.deliveryAmount ?? 0,
    items: form.lines.map((l) => ({
      ...(l.id && { id: l.id }),
      description: l.description.trim(),
      quantity: l.quantity ?? 1,
      unitPrice: l.unitPrice ?? 0,
    })),
  }
}

async function save() {
  submitted.value = true
  if (!valid.value || blocked.value) return
  saving.value = true
  error.value = null
  try {
    let saved: Invoice
    if (props.id && original.value) {
      const kept = new Set(form.lines.map((l) => l.id).filter(Boolean))
      const deleteItemIds = original.value.items.map((i) => i.id).filter((id) => !kept.has(id))
      saved = await invoicesApi.update(props.id, { ...payload(), deleteItemIds })
    } else {
      if (!org.organization) throw new Error('Organisation introuvable.')
      saved = await invoicesApi.create(org.organization.id, payload())
    }
    void store.fetch()
    await router.replace({ name: 'invoice', params: { id: saved.id } })
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    saving.value = false
  }
}

function close() {
  void router.replace(props.id ? { name: 'invoice', params: { id: props.id } } : { name: 'invoices' })
}
</script>

<template>
  <form class="min-h-dvh bg-neutral-50 lg:min-h-0" novalidate @submit.prevent="save">
    <!-- Barre du haut (mobile) -->
    <header class="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-neutral-200 bg-white px-2 lg:hidden">
      <button type="button" class="grid size-10 place-items-center text-2xl" aria-label="Fermer" @click="close"><i aria-hidden="true" class="bx bx-x" /></button>
      <span class="font-semibold">{{ isEdit ? 'Modifier la facture' : 'Nouvelle facture' }}</span>
    </header>

    <div class="px-4 py-5 pb-36 lg:px-9 lg:py-7 lg:pb-6">
      <div class="hidden max-w-[820px] items-center justify-between lg:flex">
        <h2 class="text-[1.35rem] font-semibold tracking-tight">
          {{ isEdit ? `Modifier ${original?.number ?? 'la facture'}` : 'Nouvelle facture' }}
        </h2>
        <button type="button" class="flex items-center gap-1 text-neutral-500 hover:text-neutral-800" @click="close"><i aria-hidden="true" class="bx bx-x text-2xl" />Fermer</button>
      </div>

      <div v-if="loading" class="mt-5 h-96 max-w-[820px] animate-pulse rounded-2xl bg-neutral-100" />
      <AppAlert v-else-if="loadError" class="mt-5 max-w-[820px]">{{ loadError }}</AppAlert>
      <AppAlert v-else-if="notEditable" type="info" class="mt-5 max-w-[820px]">
        Seuls les brouillons peuvent être modifiés.
        <RouterLink :to="{ name: 'invoice', params: { id } }" class="mt-1 block font-medium underline">Voir la facture</RouterLink>
      </AppAlert>

      <div v-else class="mt-5 grid max-w-[820px] gap-4">
        <AppAlert v-if="blocked" type="warning">Votre organisation doit être active pour créer une facture.</AppAlert>
        <AppAlert v-if="error">{{ error }}</AppAlert>

        <!-- Client -->
        <section class="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <h3 class="mb-4 font-semibold">Client</h3>
          <div class="grid gap-4 sm:grid-cols-2">
            <AppInput v-model="form.clientName" label="Nom du client" :error="submitted ? errors.clientName : null" required />
            <AppInput v-model="form.clientPhone" label="Téléphone" type="tel" optional />
            <AppInput v-model="form.clientEmail" label="E-mail" type="email" optional :error="submitted ? errors.clientEmail : null" />
            <AppInput v-model="form.clientAddress" label="Adresse" optional />
          </div>
        </section>

        <!-- Articles -->
        <section class="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <h3 class="mb-3 font-semibold">Articles</h3>
          <div class="hidden grid-cols-[minmax(0,1fr)_80px_150px_130px_36px] gap-2 border-b border-neutral-200 pb-2 text-xs font-medium tracking-wide text-neutral-400 uppercase sm:grid">
            <span>Description</span><span>Qté</span><span class="text-right">Prix unitaire (FCFA)</span><span class="text-right">Total</span><span />
          </div>
          <div
            v-for="(line, i) in form.lines"
            :key="line.key"
            class="mt-3 grid grid-cols-[72px_minmax(0,1fr)_36px] gap-2 rounded-xl border border-neutral-200 p-3 sm:mt-2 sm:grid-cols-[minmax(0,1fr)_80px_150px_130px_36px] sm:items-center sm:rounded-none sm:border-0 sm:p-0"
          >
            <input
              :id="`desc-${line.key}`"
              v-model="line.description"
              placeholder="Description de l’article"
              :aria-label="`Description de l’article ${i + 1}`"
              class="col-span-3 h-10 min-w-0 rounded-lg border bg-white px-3 outline-none focus:border-primary-600 focus:ring-3 focus:ring-primary-50 sm:col-span-1"
              :class="submitted && errors.lines[i]?.description ? 'border-danger-700' : 'border-neutral-200'"
            />
            <input
              :value="line.quantity ?? ''"
              inputmode="numeric"
              :aria-label="`Quantité de l’article ${i + 1}`"
              class="h-10 min-w-0 rounded-lg border bg-white px-3 outline-none focus:border-primary-600 focus:ring-3 focus:ring-primary-50"
              :class="submitted && errors.lines[i]?.quantity ? 'border-danger-700' : 'border-neutral-200'"
              @input="onQuantity(line, $event)"
            />
            <MoneyInput v-model="line.unitPrice" :label="`Prix unitaire de l’article ${i + 1}`" :invalid="submitted && errors.lines[i]?.unitPrice" />
            <span class="col-span-3 text-right text-sm text-neutral-500 sm:col-span-1 sm:text-[15px] sm:font-semibold sm:text-neutral-900">
              <span class="sm:hidden">Total : </span><b class="font-semibold text-neutral-900">{{ formatFCFA(lineTotal(line)) }}</b>
            </span>
            <button
              type="button"
              class="row-start-2 col-start-3 grid size-9 place-items-center rounded-lg text-xl text-neutral-400 hover:bg-danger-50 hover:text-danger-700 disabled:opacity-30 sm:row-start-auto sm:col-start-auto"
              :disabled="form.lines.length === 1"
              :aria-label="`Retirer l’article ${i + 1}`"
              @click="removeLine(line.key)"
            >
              <i aria-hidden="true" class="bx bx-trash" />
            </button>
          </div>
          <p v-if="submitted && !errors.lines.every((e) => !e.description && !e.quantity && !e.unitPrice)" class="mt-2 text-[13px] text-danger-700">
            Chaque article a besoin d’une description, d’une quantité et d’un prix.
          </p>
          <button type="button" class="mt-3 inline-flex items-center gap-1.5 py-1.5 font-medium text-primary-600 hover:underline" @click="addLine">
            <i aria-hidden="true" class="bx bx-plus text-lg" />Ajouter un article
          </button>
        </section>

        <!-- Livraison et totaux -->
        <section class="flex flex-col gap-5 rounded-2xl border border-neutral-200 bg-white p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <div class="sm:w-56">
            <label for="delivery" class="mb-1.5 block text-sm font-medium text-neutral-700">Frais de livraison (FCFA)</label>
            <MoneyInput id="delivery" v-model="form.deliveryAmount" />
          </div>
          <div class="space-y-1 text-[15px] sm:w-80">
            <div class="flex justify-between py-1 text-neutral-600"><span>Sous-total ({{ totals.count }} article{{ totals.count > 1 ? 's' : '' }})</span><span>{{ formatFCFA(totals.sub) }}</span></div>
            <div class="flex justify-between py-1 text-neutral-600"><span>Livraison</span><span>{{ formatFCFA(totals.delivery) }}</span></div>
            <div class="mt-1.5 flex justify-between rounded-lg bg-primary-50 px-3.5 py-3 text-base font-bold text-primary-800"><span>Total</span><span>{{ formatFCFA(totals.total) }}</span></div>
          </div>
        </section>

        <!-- Enregistrement (PC) -->
        <div class="hidden justify-end gap-2 lg:flex">
          <AppButton variant="outline" @click="close">Annuler</AppButton>
          <AppButton type="submit" icon="bx-save" :loading="saving" :disabled="blocked">{{ isEdit ? 'Enregistrer les modifications' : 'Enregistrer le brouillon' }}</AppButton>
        </div>
      </div>
    </div>

    <!-- Enregistrement (mobile) -->
    <div v-if="!loading && !loadError && !notEditable" class="fixed inset-x-0 bottom-0 z-10 border-t border-neutral-200 bg-white px-4 pt-3 pb-5 lg:hidden">
      <div class="mb-2 flex justify-between font-bold"><span>Total</span><span>{{ formatFCFA(totals.total) }}</span></div>
      <AppButton type="submit" block icon="bx-save" :loading="saving" :disabled="blocked">{{ isEdit ? 'Enregistrer' : 'Enregistrer le brouillon' }}</AppButton>
    </div>
  </form>
</template>
