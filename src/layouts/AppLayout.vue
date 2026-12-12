<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/core/stores/auth'
import { useOrganizationStore } from '@/core/stores/organization'
import BrandLogo from '@/shared/components/BrandLogo.vue'
import OrganizationStatusBanner from '@/features/app/components/OrganizationStatusBanner.vue'

const auth = useAuthStore()
const org = useOrganizationStore()
const router = useRouter()
const route = useRoute()
// Détail ou formulaire en plein écran sur mobile : ils ont leur propre barre du haut et leurs actions en bas
const fullscreen = computed(() => !!route.meta.mobileFullscreen)
const menuOpen = ref(false)

const NAV = [
  { name: 'home', label: 'Accueil', icon: 'bx-home-alt' },
  { name: 'invoices', label: 'Factures', icon: 'bx-receipt' },
  { name: 'organization', label: 'Organisation', icon: 'bx-buildings' },
  { name: 'team', label: 'Équipe', icon: 'bx-group', ownerOnly: true },
  { name: 'profile', label: 'Profil', icon: 'bx-user' },
]
const nav = computed(() => NAV.filter((n) => !n.ownerOnly || auth.isOwner))
const roleLabel = computed(() => (auth.isOwner ? 'Propriétaire' : 'Collaborateur'))

onMounted(() => {
  if (auth.user?.organizationId && !org.organization) void org.load(auth.user.organizationId).catch(() => {})
})

async function logout() {
  menuOpen.value = false
  await auth.logout()
  org.reset()
  await router.push({ name: 'login' })
}
</script>

<template>
  <div class="min-h-dvh lg:grid lg:grid-cols-[84px_minmax(0,1fr)]">
    <div v-if="menuOpen" class="fixed inset-0 z-20" aria-hidden="true" @click="menuOpen = false" />
    <!-- Rail de navigation (PC) -->
    <nav class="sticky top-0 z-30 hidden h-dvh flex-col items-center gap-1.5 bg-navy-900 py-5 lg:flex" aria-label="Navigation principale">
      <RouterLink to="/app" class="mb-5"><img src="/logo.svg" alt="Facturly" width="38" height="38" /></RouterLink>
      <RouterLink
        v-for="item in nav"
        :key="item.name"
        :to="{ name: item.name }"
        class="flex w-[68px] flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] text-primary-100 transition hover:bg-white/5"
        active-class="!bg-white/10 !text-white"
      >
        <i aria-hidden="true" class="bx text-[22px]" :class="item.icon" />{{ item.label }}
      </RouterLink>
      <div class="relative z-30 mt-auto">
        <button
          class="grid size-10 place-items-center rounded-full bg-coral-500 text-sm font-semibold text-white"
          :aria-label="`Compte de ${auth.fullName}`"
          @click="menuOpen = !menuOpen"
        >
          {{ auth.initials }}
        </button>
        <div v-if="menuOpen" class="absolute bottom-0 left-14 z-30 w-64 rounded-xl border border-neutral-200 bg-white p-2 shadow-xl">
          <div class="px-3 py-2">
            <div class="font-semibold">{{ auth.fullName }}</div>
            <div class="text-sm text-neutral-500">{{ auth.user?.email }}</div>
            <div class="mt-1 text-xs text-neutral-400">{{ org.organization?.name }} · {{ roleLabel }}</div>
          </div>
          <button class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-danger-700 hover:bg-danger-50" @click="logout">
            <i aria-hidden="true" class="bx bx-log-out text-lg" />Se déconnecter
          </button>
        </div>
      </div>
    </nav>

    <div class="flex min-h-dvh min-w-0 flex-col lg:h-dvh lg:overflow-hidden" :class="fullscreen ? 'pb-0' : 'pb-16 lg:pb-0'">
      <!-- Barre du haut (mobile) -->
      <header v-if="!fullscreen" class="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-neutral-200 bg-white px-4 lg:hidden">
        <RouterLink to="/app"><BrandLogo :size="30" /></RouterLink>
        <button class="grid size-9 place-items-center rounded-full bg-coral-500 text-sm font-semibold text-white" @click="menuOpen = !menuOpen">
          {{ auth.initials }}
        </button>
        <div v-if="menuOpen" class="absolute top-14 right-3 z-30 w-64 rounded-xl border border-neutral-200 bg-white p-2 shadow-xl">
          <div class="px-3 py-2">
            <div class="font-semibold">{{ auth.fullName }}</div>
            <div class="text-sm text-neutral-500">{{ auth.user?.email }}</div>
          </div>
          <button class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-danger-700 hover:bg-danger-50" @click="logout">
            <i aria-hidden="true" class="bx bx-log-out text-lg" />Se déconnecter
          </button>
        </div>
      </header>

      <OrganizationStatusBanner />
      <main class="min-h-0 flex-1 lg:overflow-y-auto"><RouterView /></main>
    </div>

    <!-- Navigation du bas (mobile) -->
    <nav v-if="!fullscreen" class="fixed inset-x-0 bottom-0 z-20 flex h-16 items-center justify-around border-t border-neutral-200 bg-white lg:hidden" aria-label="Navigation">
      <RouterLink
        v-for="item in nav"
        :key="item.name"
        :to="{ name: item.name }"
        class="flex flex-col items-center gap-0.5 text-[11px] text-neutral-500"
        active-class="!text-primary-600 font-semibold"
      >
        <i aria-hidden="true" class="bx text-[22px]" :class="item.icon" />{{ item.label }}
      </RouterLink>
    </nav>
  </div>
</template>
