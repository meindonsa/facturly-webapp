<script setup lang="ts">
import { computed } from 'vue'
import { useInvoicesStore } from '../store'
import { useOrganizationStore } from '@/core/stores/organization'
import AppButton from '@/shared/components/AppButton.vue'

const store = useInvoicesStore()
const org = useOrganizationStore()

const text = computed(() => {
  if (!store.isEmpty) return { title: 'Sélectionnez une facture', body: 'Choisissez une facture dans la liste pour l’afficher ici.' }
  if (!org.isActive) return { title: 'Pas encore de facture', body: 'Vous pourrez créer votre première facture dès que votre organisation sera activée.' }
  return { title: 'Pas encore de facture', body: 'Créez votre première facture : elle sera enregistrée en brouillon.' }
})
</script>

<template>
  <div class="flex h-full min-h-[60vh] flex-col items-center justify-center px-6 text-center">
    <div class="grid size-16 place-items-center rounded-2xl bg-primary-50 text-[2rem] text-primary-600"><i aria-hidden="true" class="bx bx-receipt" /></div>
    <h2 class="mt-4 text-lg font-semibold">{{ text.title }}</h2>
    <p class="mt-1.5 max-w-sm text-neutral-500">{{ text.body }}</p>
    <AppButton v-if="store.isEmpty && org.isActive" :to="{ name: 'invoice-new' }" icon="bx-plus" class="mt-6">Nouvelle facture</AppButton>
  </div>
</template>
