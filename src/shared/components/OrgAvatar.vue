<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = withDefaults(defineProps<{ name: string; logoUrl?: string | null; size?: number }>(), { logoUrl: null, size: 48 })
const broken = ref(false)
watch(() => props.logoUrl, () => (broken.value = false))
const initials = computed(() =>
  props.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase(),
)
</script>

<template>
  <img
    v-if="logoUrl && !broken"
    :src="logoUrl"
    alt=""
    class="shrink-0 rounded-xl border border-neutral-100 bg-white object-contain"
    :style="{ width: `${size}px`, height: `${size}px` }"
    @error="broken = true"
  />
  <span
    v-else
    aria-hidden="true"
    class="grid shrink-0 place-items-center rounded-xl bg-coral-50 font-semibold text-coral-500"
    :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * 0.36)}px` }"
  >
    {{ initials }}
  </span>
</template>
