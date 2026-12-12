<script setup lang="ts">
import { ref } from 'vue'
import { usePlatformStore } from '@/core/stores/platform'
import BrandLogo from '@/shared/components/BrandLogo.vue'
import AppButton from '@/shared/components/AppButton.vue'

const platform = usePlatformStore()
const checking = ref(false)

async function retry() {
  checking.value = true
  await platform.check()
  checking.value = false
}
</script>

<template>
  <div class="flex min-h-dvh flex-col items-center justify-center bg-neutral-50 px-6 text-center">
    <BrandLogo />
    <div class="mt-10 grid size-16 place-items-center rounded-2xl bg-coral-50 text-4xl text-coral-500"><i aria-hidden="true" class="bx bx-wrench" /></div>
    <h1 class="mt-5 text-2xl font-semibold tracking-tight">Facturly est en maintenance</h1>
    <p class="mt-2 max-w-md text-neutral-500">Nous améliorons le service. Vos données sont en sécurité. Réessayez dans quelques minutes.</p>
    <div class="mt-7 flex gap-3">
      <AppButton icon="bx-refresh" :loading="checking" @click="retry">Réessayer</AppButton>
      <AppButton to="/" variant="outline">Retour au site</AppButton>
    </div>
  </div>
</template>
