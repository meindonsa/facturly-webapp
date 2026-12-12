<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <section class="rounded-2xl border border-neutral-200 bg-white">
    <header class="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-100 px-5 py-4 sm:px-6">
      <div class="min-w-0">
        <h2 class="font-semibold text-neutral-900">{{ title }}</h2>
        <p v-if="description" class="mt-0.5 text-sm text-neutral-500">{{ description }}</p>
      </div>
      <slot name="actions" />
    </header>
    <div class="px-5 py-5 sm:px-6"><slot /></div>
  </section>
</template>
