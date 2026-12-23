<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useAuthStore } from '@/core/stores/auth'
import { useOrganizationStore } from '@/core/stores/organization'
import { toApiError } from '@/core/http/errors'
import AppAlert from '@/shared/components/AppAlert.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'
import OrgAvatar from '@/shared/components/OrgAvatar.vue'
import PageHeader from '@/shared/components/PageHeader.vue'
import SectionCard from '@/shared/components/SectionCard.vue'
import { formatDate, formatFCFA } from '@/shared/utils/format'
import type { OrganizationStatus } from '@/shared/types/organization'
import type { Subscription } from '@/shared/types/subscription'
import { organizationApi } from '../api'

const auth = useAuthStore()
const store = useOrganizationStore()
const org = computed(() => store.organization)
// Seul le propriétaire modifie les informations et le logo de l'organisation
const canEdit = computed(() => auth.isOwner)

const STATUS: Record<OrganizationStatus, { label: string; cls: string; text: string }> = {
  ACTIVE: { label: 'Active', cls: 'bg-success-50 text-success-700', text: 'Votre organisation peut créer des factures.' },
  PENDING: {
    label: 'En attente',
    cls: 'bg-warning-50 text-warning-700',
    text: 'Notre équipe vérifie votre organisation. La création de factures sera possible dès son activation.',
  },
  SUSPENDED: { label: 'Suspendue', cls: 'bg-danger-50 text-danger-700', text: 'Contactez le support pour réactiver votre organisation.' },
  INACTIVE: {
    label: 'Inactive',
    cls: 'bg-danger-50 text-danger-700',
    text: 'Votre abonnement a expiré ou l’organisation a été désactivée. Contactez le support.',
  },
  DELETED: { label: 'Supprimée', cls: 'bg-neutral-100 text-neutral-600', text: 'Cette organisation a été supprimée.' },
}
const status = computed(() => (org.value ? STATUS[org.value.status] : null))

// Informations
const form = reactive({ name: '', email: '', phone: '', address: '' })
const errors = reactive<{ name: string | null; email: string | null }>({ name: null, email: null })
const saving = ref(false)
const saveError = ref<string | null>(null)
const saved = ref(false)

function fillForm() {
  if (!org.value) return
  form.name = org.value.name
  form.email = org.value.email ?? ''
  form.phone = org.value.phone ?? ''
  form.address = org.value.address ?? ''
}
watch(org, fillForm, { immediate: true })

const dirty = computed(
  () =>
    !!org.value &&
    (form.name !== org.value.name ||
      form.email !== (org.value.email ?? '') ||
      form.phone !== (org.value.phone ?? '') ||
      form.address !== (org.value.address ?? '')),
)

async function saveInfo() {
  if (!org.value) return
  saved.value = false
  saveError.value = null
  errors.name = form.name ? null : 'Le nom de l’organisation est requis.'
  errors.email = !form.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? null : 'Adresse e-mail invalide.'
  if (errors.name || errors.email) return
  saving.value = true
  try {
    // L'API ignore les champs absents : un champ vidé n'est donc pas envoyé
    store.set(
      await organizationApi.updateInfo(org.value.id, {
        name: form.name,
        email: form.email || undefined,
        phone: form.phone || undefined,
        address: form.address || undefined,
      }),
    )
    saved.value = true
  } catch (e) {
    saveError.value = toApiError(e).message
  } finally {
    saving.value = false
  }
}

// Logo : fichier envoyé à l'API, qui le stocke (Cloudflare R2) et renvoie l'organisation à jour
const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const LOGO_MAX = 2 * 1024 * 1024
const fileInput = ref<HTMLInputElement | null>(null)
const logoBusy = ref<'upload' | 'remove' | null>(null)
const logoError = ref<string | null>(null)
const logoSaved = ref<string | null>(null)
const confirmRemoveLogo = ref(false)

async function onLogoPicked(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = '' // permet de choisir à nouveau le même fichier
  if (!file || !org.value) return
  logoSaved.value = null
  logoError.value = !LOGO_TYPES.includes(file.type)
    ? 'Format non accepté : utilisez une image PNG, JPG ou WebP.'
    : file.size > LOGO_MAX
      ? 'Le logo ne doit pas dépasser 2 Mo.'
      : null
  if (logoError.value) return
  logoBusy.value = 'upload'
  try {
    store.set(await organizationApi.uploadLogo(org.value.id, file))
    logoSaved.value = 'Logo enregistré. Il apparaît sur vos factures.'
  } catch (err) {
    logoError.value = toApiError(err).message
  } finally {
    logoBusy.value = null
  }
}

async function removeLogo() {
  if (!org.value) return
  logoBusy.value = 'remove'
  logoError.value = logoSaved.value = null
  try {
    store.set(await organizationApi.removeLogo(org.value.id))
    confirmRemoveLogo.value = false
    logoSaved.value = 'Logo retiré.'
  } catch (err) {
    logoError.value = toApiError(err).message
  } finally {
    logoBusy.value = null
  }
}

// Abonnement
const subscription = ref<Subscription | null>(null)
const subLoading = ref(true)
const subError = ref<string | null>(null)
const daysLeft = computed(() =>
  subscription.value ? Math.max(0, Math.ceil((new Date(subscription.value.expiresAt).getTime() - Date.now()) / 86_400_000)) : 0,
)

/** Part restante de la période payée (de paidAt à expiresAt) */
const remainingShare = computed(() => {
  if (!subscription.value) return 0
  const start = new Date(subscription.value.paidAt).getTime()
  const end = new Date(subscription.value.expiresAt).getTime()
  return end > start ? Math.min(100, Math.max(0, ((end - Date.now()) / (end - start)) * 100)) : 0
})

async function loadSubscription() {
  const id = auth.user?.organizationId
  if (!id) return
  subLoading.value = true
  subError.value = null
  try {
    subscription.value = await organizationApi.activeSubscription(id)
  } catch (e) {
    subError.value = toApiError(e).message
  } finally {
    subLoading.value = false
  }
}

onMounted(() => {
  void loadSubscription()
  if (!store.organization && auth.user?.organizationId) void store.load(auth.user.organizationId).catch(() => {})
})
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
    <PageHeader title="Organisation" :subtitle="canEdit ? 'Les informations qui apparaissent sur vos factures.' : 'Seul le propriétaire peut modifier ces informations.'" />

    <div v-if="!org" class="grid h-40 place-items-center text-neutral-400"><i aria-hidden="true" class="bx bx-loader-alt bx-spin text-3xl" /></div>

    <div v-else class="grid gap-5">
      <!-- Identité -->
      <section class="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
        <OrgAvatar :name="org.name" :logo-url="org.logoUrl" :size="64" />
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-lg font-semibold">{{ org.name }}</h2>
            <span v-if="status" class="rounded-full px-2.5 py-0.5 text-xs font-semibold" :class="status.cls">{{ status.label }}</span>
          </div>
          <p class="mt-1 text-sm text-neutral-500">{{ status?.text }}</p>
        </div>
        <div class="text-sm text-neutral-500 sm:text-right">
          Créée le<br class="hidden sm:block" />
          <span class="font-medium text-neutral-700">{{ formatDate(org.createdAt) }}</span>
        </div>
      </section>

      <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <!-- Informations -->
        <SectionCard title="Informations" description="Nom et coordonnées affichés en haut de chaque facture.">
          <form class="grid gap-4" novalidate @submit.prevent="saveInfo">
            <fieldset :disabled="!canEdit" class="grid gap-4 sm:grid-cols-2">
              <div class="sm:col-span-2"><AppInput v-model="form.name" label="Nom de l’organisation" :error="errors.name" required /></div>
              <AppInput v-model="form.email" label="E-mail" type="email" optional :error="errors.email" />
              <AppInput v-model="form.phone" label="Téléphone" type="tel" optional />
              <div class="sm:col-span-2"><AppInput v-model="form.address" label="Adresse" optional /></div>
            </fieldset>
            <AppAlert v-if="saveError">{{ saveError }}</AppAlert>
            <AppAlert v-else-if="saved" type="success">Informations enregistrées.</AppAlert>
            <div v-if="canEdit" class="flex justify-end gap-2">
              <AppButton variant="outline" :disabled="!dirty || saving" @click="fillForm">Annuler</AppButton>
              <AppButton type="submit" :loading="saving" :disabled="!dirty">Enregistrer</AppButton>
            </div>
          </form>
        </SectionCard>

        <div class="grid content-start gap-5">
          <!-- Abonnement -->
          <SectionCard title="Abonnement">
            <div v-if="subLoading" class="h-16 animate-pulse rounded-lg bg-neutral-100" />
            <AppAlert v-else-if="subError">{{ subError }}</AppAlert>
            <div v-else-if="subscription" class="grid gap-3 text-sm">
              <div>
                <div class="text-2xl font-semibold text-neutral-900">{{ daysLeft }} jour{{ daysLeft > 1 ? 's' : '' }}</div>
                <div class="text-neutral-500">restant{{ daysLeft > 1 ? 's' : '' }}, jusqu’au {{ formatDate(subscription.expiresAt) }}</div>
              </div>
              <div class="h-1.5 overflow-hidden rounded-full bg-neutral-100">
                <div class="h-full rounded-full" :class="daysLeft <= 7 ? 'bg-warning-700' : 'bg-success-700'" :style="{ width: `${remainingShare}%` }" />
              </div>
              <dl class="grid grid-cols-2 gap-y-1.5 border-t border-neutral-100 pt-3">
                <dt class="text-neutral-500">Montant</dt>
                <dd class="text-right font-medium">{{ formatFCFA(subscription.amount) }}</dd>
                <dt class="text-neutral-500">Payé le</dt>
                <dd class="text-right font-medium">{{ formatDate(subscription.paidAt) }}</dd>
              </dl>
            </div>
            <div v-else class="text-sm text-neutral-500">
              <p class="font-medium text-neutral-700">Aucun abonnement en cours</p>
              <p class="mt-1">Le paiement dans l’application arrive bientôt. En attendant, contactez l’équipe Facturly pour vous abonner.</p>
            </div>
          </SectionCard>

          <!-- Logo -->
          <SectionCard title="Logo" description="Affiché en haut de vos factures.">
            <div class="grid gap-4">
              <div class="flex items-center gap-4">
                <OrgAvatar :name="org.name" :logo-url="org.logoUrl" :size="64" />
                <p class="text-sm text-neutral-500">PNG, JPG ou WebP, 2 Mo maximum. Un logo carré rend mieux.</p>
              </div>
              <AppAlert v-if="logoError">{{ logoError }}</AppAlert>
              <AppAlert v-else-if="logoSaved" type="success">{{ logoSaved }}</AppAlert>
              <template v-if="canEdit">
                <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" aria-label="Choisir un logo" @change="onLogoPicked" />
                <AppButton variant="outline" icon="bx-upload" :loading="logoBusy === 'upload'" :disabled="!!logoBusy" @click="fileInput?.click()">
                  {{ org.logoUrl ? 'Changer le logo' : 'Ajouter un logo' }}
                </AppButton>
                <AppButton v-if="org.logoUrl" variant="ghost" class="!text-danger-700" :disabled="!!logoBusy" @click="confirmRemoveLogo = true">Retirer le logo</AppButton>
              </template>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>

    <ConfirmDialog
      v-if="confirmRemoveLogo"
      title="Retirer le logo ?"
      confirm-label="Retirer"
      tone="danger"
      icon="bx-image"
      :loading="logoBusy === 'remove'"
      @confirm="removeLogo"
      @cancel="confirmRemoveLogo = false"
    >
      Vos factures afficheront les initiales de l’organisation à la place.
    </ConfirmDialog>
  </div>
</template>
