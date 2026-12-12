<script setup lang="ts">
import { computed } from 'vue'
import { formatNumber } from '@/shared/utils/format'

// Montant entier (FCFA) affiché avec des espaces : « 125 000 »
const model = defineModel<number | null>({ default: null })
defineProps<{ id?: string; label?: string; invalid?: boolean }>()

const display = computed(() => (model.value === null ? '' : formatNumber(model.value)))

function onInput(e: Event) {
  const el = e.target as HTMLInputElement
  const digits = el.value.replace(/\D/g, '').slice(0, 12)
  model.value = digits ? Number(digits) : null
  el.value = display.value
}
</script>

<template>
  <input
    :id="id"
    :value="display"
    inputmode="numeric"
    autocomplete="off"
    :aria-label="label"
    :aria-invalid="invalid"
    class="h-10 w-full min-w-0 rounded-lg border bg-white px-3 text-right text-[15px] outline-none focus:border-primary-600 focus:ring-3 focus:ring-primary-50"
    :class="invalid ? 'border-danger-700' : 'border-neutral-200'"
    @input="onInput"
  />
</template>
