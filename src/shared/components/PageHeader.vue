<script setup lang="ts">
defineProps<{ title: string; subtitle?: string }>()
</script>

<template>
  <header class="mb-6 flex flex-wrap items-end justify-between gap-4 lg:mb-8">
    <div class="min-w-0">
      <h1 class="text-2xl font-semibold tracking-tight text-neutral-900">{{ title }}</h1>
      <p v-if="subtitle" class="mt-1 text-[15px] text-neutral-500">{{ subtitle }}</p>
    </div>
    <slot name="actions" />
  </header>
</template>
