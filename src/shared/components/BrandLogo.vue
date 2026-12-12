<script setup lang="ts">
withDefaults(defineProps<{ light?: boolean; size?: number }>(), { light: false, size: 34 })
</script>

<template>
  <span class="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight" :class="light ? 'text-white' : 'text-neutral-900'">
    <img src="/logo.svg" alt="" :width="size" :height="size" />
    Facturly
  </span>
</template>
