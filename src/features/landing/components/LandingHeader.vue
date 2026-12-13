<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/core/stores/auth'
import BrandLogo from '@/shared/components/BrandLogo.vue'

// dark : sur le fond bleu de la landing ; clair sur les pages légales
withDefaults(defineProps<{ dark?: boolean }>(), { dark: false })
const auth = useAuthStore()
const open = ref(false)
const LINKS = [
  { href: '/#fonctionnalites', label: 'Fonctionnalités' },
  { href: '/#tarifs', label: 'Tarifs' },
  { href: '/#faq', label: 'FAQ' },
]
</script>

<template>
  <div class="relative mx-auto flex h-18 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
    <RouterLink to="/" aria-label="Facturly, accueil"><BrandLogo :light="dark" /></RouterLink>
    <nav class="hidden items-center gap-8 text-[15px] md:flex" :class="dark ? 'text-primary-100' : 'text-neutral-600'" aria-label="Sections">
      <a v-for="l in LINKS" :key="l.href" :href="l.href" class="transition" :class="dark ? 'hover:text-white' : 'hover:text-neutral-900'">{{ l.label }}</a>
    </nav>
    <div class="flex items-center gap-2">
      <template v-if="auth.isLoggedIn">
        <RouterLink to="/app" class="inline-flex h-10 items-center gap-2 rounded-lg bg-coral-500 px-4 text-[15px] font-medium whitespace-nowrap text-white hover:brightness-95">
          Ouvrir l’application<i aria-hidden="true" class="bx bx-right-arrow-alt text-lg" />
        </RouterLink>
      </template>
      <template v-else>
        <RouterLink :to="{ name: 'login' }" class="hidden h-10 items-center rounded-lg px-3 text-[15px] font-medium sm:inline-flex" :class="dark ? 'text-white hover:bg-white/10' : 'text-neutral-700 hover:bg-neutral-100'">
          Se connecter
        </RouterLink>
        <RouterLink :to="{ name: 'register' }" class="inline-flex h-10 items-center rounded-lg bg-coral-500 px-4 text-[15px] font-medium whitespace-nowrap text-white hover:brightness-95">
          Créer un compte
        </RouterLink>
      </template>
      <button
        type="button"
        class="grid size-10 place-items-center rounded-lg text-2xl md:hidden"
        :class="dark ? 'text-white hover:bg-white/10' : 'text-neutral-700 hover:bg-neutral-100'"
        :aria-expanded="open"
        aria-label="Menu"
        @click="open = !open"
      >
        <i aria-hidden="true" class="bx" :class="open ? 'bx-x' : 'bx-menu'" />
      </button>
    </div>
    <div v-if="open" class="absolute inset-x-3 top-16 z-40 grid gap-1 rounded-2xl border border-neutral-200 bg-white p-2 text-neutral-800 shadow-xl md:hidden">
      <a v-for="l in LINKS" :key="l.href" :href="l.href" class="rounded-lg px-4 py-3 hover:bg-neutral-50" @click="open = false">{{ l.label }}</a>
      <RouterLink v-if="!auth.isLoggedIn" :to="{ name: 'login' }" class="rounded-lg px-4 py-3 font-medium text-primary-600 hover:bg-neutral-50">Se connecter</RouterLink>
    </div>
  </div>
</template>
