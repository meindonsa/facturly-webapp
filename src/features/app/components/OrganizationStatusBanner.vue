<script setup lang="ts">
import { computed } from 'vue'
import { useOrganizationStore } from '@/core/stores/organization'

// Organisation non active : on prévient avant que l'utilisateur tente une action refusée par l'API
const org = useOrganizationStore()

const banner = computed(() => {
  switch (org.organization?.status) {
    case 'PENDING':
      return {
        cls: 'bg-warning-50 text-warning-700',
        icon: 'bx-time-five',
        title: 'Votre organisation est en attente d’activation.',
        text: 'Notre équipe va l’activer prochainement. En attendant, vous ne pouvez pas créer de factures.',
      }
    case 'SUSPENDED':
    case 'INACTIVE':
      return {
        cls: 'bg-danger-50 text-danger-700',
        icon: 'bx-block',
        title: 'Votre organisation n’est pas active.',
        text: 'Contactez le support pour la réactiver. La création de factures est désactivée.',
      }
    default:
      return null
  }
})
</script>

<template>
  <div v-if="banner" role="status" class="flex items-start gap-3 px-4 py-3 text-sm lg:px-8" :class="banner.cls">
    <i aria-hidden="true" class="bx mt-0.5 text-lg" :class="banner.icon" />
    <p>
      <b class="font-semibold">{{ banner.title }}</b> {{ banner.text }}
      <a v-if="org.organization?.status === 'PENDING'" href="/conditions#activation" target="_blank" class="font-medium whitespace-nowrap underline">En savoir plus</a>
    </p>
  </div>
</template>
