<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { toApiError } from '@/core/http/errors'
import AppAlert from '@/shared/components/AppAlert.vue'
import AppButton from '@/shared/components/AppButton.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'
import SectionCard from '@/shared/components/SectionCard.vue'
import { formatDate, formatTime } from '@/shared/utils/format'
import type { UserSession } from '@/shared/types/profile'
import { describeDevice, profileApi } from '../api'

const sessions = ref<UserSession[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const busy = ref<string | null>(null)
const confirmAll = ref(false)
const others = computed(() => sessions.value.filter((s) => !s.current).length)

async function load() {
  error.value = null
  try {
    // La session en cours d'abord, puis les plus récentes
    sessions.value = (await profileApi.sessions()).sort((a, b) =>
      a.current === b.current ? b.createdAt.localeCompare(a.createdAt) : a.current ? -1 : 1,
    )
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}
onMounted(load)
defineExpose({ load })

async function revoke(s: UserSession) {
  busy.value = s.id
  error.value = null
  try {
    await profileApi.revokeSession(s.id)
    sessions.value = sessions.value.filter((x) => x.id !== s.id)
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    busy.value = null
  }
}

async function revokeAll() {
  busy.value = 'all'
  error.value = null
  try {
    await profileApi.revokeOtherSessions()
    confirmAll.value = false
    await load()
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    busy.value = null
  }
}
</script>

<template>
  <SectionCard title="Appareils connectés" description="Déconnectez un appareil que vous ne reconnaissez pas.">
    <template v-if="others > 0" #actions>
      <AppButton variant="outline" class="!h-9 !px-3 text-sm" @click="confirmAll = true">Déconnecter les autres</AppButton>
    </template>

    <div v-if="loading" class="grid gap-3"><div v-for="i in 2" :key="i" class="h-12 animate-pulse rounded-lg bg-neutral-100" /></div>
    <AppAlert v-if="error" class="mb-3">{{ error }}</AppAlert>
    <ul v-if="!loading" class="-my-3 divide-y divide-neutral-100">
      <li v-for="s in sessions" :key="s.id" class="flex items-center gap-3 py-3">
        <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-neutral-100 text-xl text-neutral-600">
          <i aria-hidden="true" class="bx" :class="describeDevice(s.userAgent).icon" />
        </span>
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-medium">{{ describeDevice(s.userAgent).label }}</span>
            <span v-if="s.current" class="rounded-full bg-success-50 px-2 py-0.5 text-xs font-semibold text-success-700">Cet appareil</span>
          </div>
          <div class="text-sm text-neutral-500">
            Connecté le {{ formatDate(s.createdAt) }} à {{ formatTime(s.createdAt) }}<template v-if="s.ipAddress"> · {{ s.ipAddress }}</template>
          </div>
        </div>
        <AppButton
          v-if="!s.current"
          variant="ghost"
          class="!h-9 !px-3 text-sm !text-danger-700"
          :loading="busy === s.id"
          :aria-label="`Déconnecter ${describeDevice(s.userAgent).label}`"
          @click="revoke(s)"
        >
          Déconnecter
        </AppButton>
      </li>
    </ul>

    <ConfirmDialog
      v-if="confirmAll"
      title="Déconnecter les autres appareils ?"
      confirm-label="Déconnecter"
      tone="danger"
      icon="bx-log-out"
      :loading="busy === 'all'"
      @confirm="revokeAll"
      @cancel="confirmAll = false"
    >
      {{ others }} appareil{{ others > 1 ? 's' : '' }} devr{{ others > 1 ? 'ont' : 'a' }} se reconnecter. Cet appareil reste connecté.
    </ConfirmDialog>
  </SectionCard>
</template>
