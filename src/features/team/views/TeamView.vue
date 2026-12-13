<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useAuthStore } from '@/core/stores/auth'
import { toApiError } from '@/core/http/errors'
import AppAlert from '@/shared/components/AppAlert.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppDialog from '@/shared/components/AppDialog.vue'
import AppInput from '@/shared/components/AppInput.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'
import PageHeader from '@/shared/components/PageHeader.vue'
import { formatDate } from '@/shared/utils/format'
import type { Member } from '@/shared/types/user'
import { teamApi } from '../api'

const auth = useAuthStore()

const members = ref<Member[]>([])
const loading = ref(true)
const loadError = ref<string | null>(null)
const search = ref('')
const notice = ref<string | null>(null)

// Le propriétaire en premier, puis les collaborateurs par ordre alphabétique
const sorted = computed(() =>
  [...members.value].sort((a, b) =>
    a.role === b.role ? a.fullName.localeCompare(b.fullName, 'fr') : a.role === 'OWNER' ? -1 : 1,
  ),
)
const collaborators = computed(() => members.value.filter((m) => m.role === 'COLLABORATOR').length)

let requestId = 0
async function load() {
  const id = ++requestId
  loadError.value = null
  try {
    const res = await teamApi.list(search.value)
    if (id === requestId) members.value = res.data
  } catch (e) {
    if (id === requestId) loadError.value = toApiError(e).message
  } finally {
    if (id === requestId) loading.value = false
  }
}
let timer: ReturnType<typeof setTimeout> | undefined
watch(search, () => {
  clearTimeout(timer)
  timer = setTimeout(load, 300)
})
onMounted(load)

function initials(m: Member) {
  return `${m.firstName[0] ?? ''}${m.lastName[0] ?? ''}`.toUpperCase()
}

// Invitation
const inviting = ref(false)
const invite = reactive({ firstName: '', lastName: '', email: '' })
const inviteErrors = reactive<Record<'firstName' | 'lastName' | 'email', string | null>>({ firstName: null, lastName: null, email: null })
const inviteError = ref<string | null>(null)
const inviteSending = ref(false)

function openInvite() {
  Object.assign(invite, { firstName: '', lastName: '', email: '' })
  Object.assign(inviteErrors, { firstName: null, lastName: null, email: null })
  inviteError.value = null
  inviting.value = true
}

async function sendInvite() {
  inviteErrors.firstName = invite.firstName ? null : 'Le prénom est requis.'
  inviteErrors.lastName = invite.lastName ? null : 'Le nom est requis.'
  inviteErrors.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invite.email) ? null : 'Adresse e-mail invalide.'
  if (inviteErrors.firstName || inviteErrors.lastName || inviteErrors.email) return
  inviteSending.value = true
  inviteError.value = null
  try {
    const created = await teamApi.invite({ ...invite })
    inviting.value = false
    notice.value = `Invitation envoyée à ${created.email}. Le lien reçu par e-mail lui permet de choisir son mot de passe.`
    await load()
  } catch (e) {
    inviteError.value = toApiError(e).message
  } finally {
    inviteSending.value = false
  }
}

// Bloquer, débloquer, supprimer
type Action = 'block' | 'unblock' | 'remove'
const pending = ref<{ action: Action; member: Member } | null>(null)
const acting = ref(false)
const actionError = ref<string | null>(null)
const openMenu = ref<string | null>(null)

function ask(action: Action, member: Member) {
  openMenu.value = null
  actionError.value = null
  pending.value = { action, member }
}

async function confirm() {
  if (!pending.value) return
  const { action, member } = pending.value
  acting.value = true
  try {
    if (action === 'block') await teamApi.block(member.id)
    else if (action === 'unblock') await teamApi.unblock(member.id)
    else await teamApi.remove(member.id)
    notice.value =
      action === 'block'
        ? `Le compte de ${member.fullName} est bloqué : il ne peut plus se connecter.`
        : action === 'unblock'
          ? `Le compte de ${member.fullName} est débloqué.`
          : `${member.fullName} ne fait plus partie de l’équipe.`
    pending.value = null
    await load()
  } catch (e) {
    actionError.value = toApiError(e).message
  } finally {
    acting.value = false
  }
}

const DIALOG: Record<Action, { title: string; label: string; tone: 'danger' | 'primary'; icon: string; text: (m: Member) => string }> = {
  block: {
    title: 'Bloquer ce collaborateur ?',
    label: 'Bloquer',
    tone: 'danger',
    icon: 'bx-block',
    text: (m) => `Le compte de ${m.fullName} ne pourra plus se connecter jusqu’à ce que vous le débloquiez. Ses factures restent visibles.`,
  },
  unblock: {
    title: 'Débloquer ce collaborateur ?',
    label: 'Débloquer',
    tone: 'primary',
    icon: 'bx-lock-open-alt',
    text: (m) => `Le compte de ${m.fullName} pourra de nouveau se connecter et créer des factures.`,
  },
  remove: {
    title: 'Retirer ce collaborateur ?',
    label: 'Retirer',
    tone: 'danger',
    icon: 'bx-trash',
    text: (m) => `Le compte de ${m.fullName} n’aura plus accès à l’organisation. Ses factures sont conservées. Cette action est définitive.`,
  },
}
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
    <PageHeader title="Équipe" :subtitle="loading ? undefined : `${collaborators} collaborateur${collaborators > 1 ? 's' : ''} en plus de vous`">
      <template #actions>
        <AppButton icon="bx-user-plus" @click="openInvite">Inviter un collaborateur</AppButton>
      </template>
    </PageHeader>

    <AppAlert v-if="notice" type="success" class="mb-4">{{ notice }}</AppAlert>

    <section class="rounded-2xl border border-neutral-200 bg-white">
      <div class="border-b border-neutral-100 p-4 sm:px-6">
        <label class="flex h-10 items-center gap-2 rounded-lg border border-neutral-200 px-3 focus-within:border-primary-600 sm:max-w-xs">
          <i aria-hidden="true" class="bx bx-search text-lg text-neutral-400" />
          <input v-model.trim="search" type="search" placeholder="Nom ou e-mail" aria-label="Rechercher un membre" class="min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
        </label>
      </div>

      <div v-if="loading" class="grid gap-3 p-6"><div v-for="i in 3" :key="i" class="h-12 animate-pulse rounded-lg bg-neutral-100" /></div>
      <AppAlert v-else-if="loadError" class="m-6">{{ loadError }}</AppAlert>
      <p v-else-if="sorted.length === 0" class="p-10 text-center text-neutral-400">Aucun membre ne correspond.</p>

      <ul v-else class="divide-y divide-neutral-100">
        <li v-for="m in sorted" :key="m.id" class="flex items-center gap-3 px-4 py-3.5 sm:px-6">
          <span
            aria-hidden="true"
            class="grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold"
            :class="m.role === 'OWNER' ? 'bg-coral-500 text-white' : m.status === 'BLOCKED' ? 'bg-neutral-100 text-neutral-400' : 'bg-primary-50 text-primary-700'"
          >
            {{ initials(m) }}
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span class="truncate font-medium" :class="m.status === 'BLOCKED' && 'text-neutral-400'">{{ m.fullName }}</span>
              <span v-if="m.id === auth.user?.id" class="text-xs text-neutral-400">(vous)</span>
              <span v-if="m.status === 'BLOCKED'" class="rounded-full bg-danger-50 px-2 py-0.5 text-xs font-semibold text-danger-700">Bloqué</span>
            </div>
            <div class="truncate text-sm text-neutral-500">{{ m.email }}</div>
          </div>
          <div class="hidden w-44 shrink-0 text-sm sm:block">
            <div class="font-medium text-neutral-700">{{ m.role === 'OWNER' ? 'Propriétaire' : 'Collaborateur' }}</div>
            <div class="text-neutral-400">depuis le {{ formatDate(m.createdAt) }}</div>
          </div>
          <div class="relative w-9">
            <template v-if="m.role === 'COLLABORATOR'">
              <button
                class="grid size-9 place-items-center rounded-lg text-xl text-neutral-500 hover:bg-neutral-100"
                :aria-label="`Actions pour ${m.fullName}`"
                :aria-expanded="openMenu === m.id"
                @click="openMenu = openMenu === m.id ? null : m.id"
              >
                <i aria-hidden="true" class="bx bx-dots-vertical-rounded" />
              </button>
              <div v-if="openMenu === m.id" class="fixed inset-0 z-10" aria-hidden="true" @click="openMenu = null" />
              <div v-if="openMenu === m.id" class="absolute top-10 right-0 z-20 w-52 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl" role="menu">
                <button v-if="m.status === 'ACTIVE'" role="menuitem" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-neutral-50" @click="ask('block', m)">
                  <i aria-hidden="true" class="bx bx-block text-lg" />Bloquer
                </button>
                <button v-else role="menuitem" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-neutral-50" @click="ask('unblock', m)">
                  <i aria-hidden="true" class="bx bx-lock-open-alt text-lg" />Débloquer
                </button>
                <button role="menuitem" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-danger-700 hover:bg-danger-50" @click="ask('remove', m)">
                  <i aria-hidden="true" class="bx bx-trash text-lg" />Retirer de l’équipe
                </button>
              </div>
            </template>
          </div>
        </li>
      </ul>
    </section>

    <p class="mt-4 text-sm text-neutral-500">
      Les collaborateurs créent et gèrent les factures. Seul le propriétaire modifie l’organisation et l’équipe.
    </p>

    <AppDialog v-if="inviting" title="Inviter un collaborateur" description="Un e-mail lui permettra de choisir son mot de passe." @close="inviting = false">
      <form class="grid gap-4" novalidate @submit.prevent="sendInvite">
        <div class="grid gap-4 sm:grid-cols-2">
          <AppInput v-model="invite.firstName" label="Prénom" autocomplete="off" :error="inviteErrors.firstName" />
          <AppInput v-model="invite.lastName" label="Nom" autocomplete="off" :error="inviteErrors.lastName" />
        </div>
        <AppInput v-model="invite.email" label="Adresse e-mail" type="email" autocomplete="off" :error="inviteErrors.email" />
        <AppAlert v-if="inviteError">{{ inviteError }}</AppAlert>
        <div class="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AppButton variant="outline" @click="inviting = false">Annuler</AppButton>
          <AppButton type="submit" icon="bx-send" :loading="inviteSending">Envoyer l’invitation</AppButton>
        </div>
      </form>
    </AppDialog>

    <ConfirmDialog
      v-if="pending"
      :title="DIALOG[pending.action].title"
      :confirm-label="DIALOG[pending.action].label"
      :tone="DIALOG[pending.action].tone"
      :icon="DIALOG[pending.action].icon"
      :loading="acting"
      @confirm="confirm"
      @cancel="pending = null"
    >
      {{ DIALOG[pending.action].text(pending.member) }}
      <AppAlert v-if="actionError" class="mt-3">{{ actionError }}</AppAlert>
    </ConfirmDialog>
  </div>
</template>
