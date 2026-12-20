<script setup lang="ts">
import LandingFooter from './LandingFooter.vue'
import LandingHeader from './LandingHeader.vue'

defineProps<{ title: string; updatedAt: string }>()
</script>

<template>
  <div class="min-h-dvh bg-white text-neutral-900">
    <header class="border-b border-neutral-200"><LandingHeader /></header>
    <main class="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">{{ title }}</h1>
      <p class="mt-2 text-sm text-neutral-500">Dernière mise à jour : {{ updatedAt }}</p>
      <div class="mt-4 rounded-xl bg-warning-50 px-4 py-3 text-sm text-warning-700">
        Texte provisoire, à faire relire avant la mise en ligne publique.
      </div>
      <div class="legal mt-10"><slot /></div>
    </main>
    <LandingFooter />
  </div>
</template>

<style scoped>
@reference '@/assets/main.css';
.legal :deep(h2) {
  @apply mt-10 mb-3 text-xl font-semibold;
}
.legal :deep(p),
.legal :deep(li) {
  @apply leading-relaxed text-neutral-700;
}
.legal :deep(p + p) {
  @apply mt-3;
}
.legal :deep(ul) {
  @apply mt-3 grid list-disc gap-1.5 pl-5;
}
</style>
