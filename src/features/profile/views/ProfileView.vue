<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/core/stores/auth'
import { useOrganizationStore } from '@/core/stores/organization'
import AppButton from '@/shared/components/AppButton.vue'
import PageHeader from '@/shared/components/PageHeader.vue'
import MfaCard from '../components/MfaCard.vue'
import PasswordCard from '../components/PasswordCard.vue'
import ProfileInfoCard from '../components/ProfileInfoCard.vue'
import SessionsCard from '../components/SessionsCard.vue'

const auth = useAuthStore()
const org = useOrganizationStore()
const router = useRouter()
const sessions = ref<InstanceType<typeof SessionsCard> | null>(null)
const roleLabel = computed(() => (auth.isOwner ? 'Propriétaire' : 'Collaborateur'))

async function logout() {
  await auth.logout()
  org.reset()
  await router.push({ name: 'login' })
}
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
    <PageHeader title="Profil" subtitle="Vos informations et la sécurité de votre compte." />

    <section class="mb-5 flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
      <span aria-hidden="true" class="grid size-14 shrink-0 place-items-center rounded-full bg-coral-500 text-lg font-semibold text-white">{{ auth.initials }}</span>
      <div class="min-w-0">
        <div class="truncate text-lg font-semibold">{{ auth.fullName }}</div>
        <div class="truncate text-sm text-neutral-500">{{ roleLabel }}<template v-if="org.organization"> · {{ org.organization.name }}</template></div>
      </div>
    </section>

    <div class="grid gap-5">
      <ProfileInfoCard />
      <PasswordCard @changed="sessions?.load()" />
      <MfaCard />
      <SessionsCard ref="sessions" />
      <div class="flex justify-center pt-2 lg:hidden">
        <AppButton variant="ghost" icon="bx-log-out" class="!text-danger-700" @click="logout">Se déconnecter</AppButton>
      </div>
    </div>
  </div>
</template>
