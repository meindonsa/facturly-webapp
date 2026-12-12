<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

// Saisie d'un code à 6 chiffres, case par case, avec collage du code entier
const props = withDefaults(defineProps<{ length?: number; disabled?: boolean; invalid?: boolean }>(), {
  length: 6,
  disabled: false,
  invalid: false,
})
const emit = defineEmits<{ complete: [code: string] }>()
const model = defineModel<string>({ default: '' })

const digits = ref<string[]>(Array.from({ length: props.length }, (_, i) => model.value[i] ?? ''))
const inputs = ref<HTMLInputElement[]>([])

watch(model, (v) => {
  if (v === digits.value.join('')) return
  digits.value = Array.from({ length: props.length }, (_, i) => v[i] ?? '')
})

function sync() {
  const code = digits.value.join('')
  model.value = code
  if (code.length === props.length && /^\d+$/.test(code)) emit('complete', code)
}

function focus(i: number) {
  void nextTick(() => inputs.value[Math.max(0, Math.min(i, props.length - 1))]?.focus())
}

function onInput(i: number, e: Event) {
  const el = e.target as HTMLInputElement
  const value = el.value.replace(/\D/g, '')
  if (value.length > 1) {
    fill(value, i)
    return
  }
  digits.value[i] = value
  el.value = value
  if (value) focus(i + 1)
  sync()
}

function fill(value: string, from = 0) {
  value.slice(0, props.length - from).split('').forEach((d, k) => (digits.value[from + k] = d))
  focus(Math.min(from + value.length, props.length - 1))
  sync()
}

function onKeydown(i: number, e: KeyboardEvent) {
  if (e.key === 'Backspace' && !digits.value[i]) focus(i - 1)
  if (e.key === 'ArrowLeft') focus(i - 1)
  if (e.key === 'ArrowRight') focus(i + 1)
}

function onPaste(e: ClipboardEvent) {
  const text = e.clipboardData?.getData('text')?.replace(/\D/g, '') ?? ''
  if (!text) return
  e.preventDefault()
  fill(text)
}

defineExpose({ focus: () => focus(digits.value.findIndex((d) => !d) === -1 ? 0 : digits.value.findIndex((d) => !d)) })
</script>

<template>
  <div class="flex justify-between gap-2 sm:gap-3" @paste="onPaste">
    <input
      v-for="(d, i) in digits"
      :key="i"
      ref="inputs"
      :value="d"
      :disabled="disabled"
      inputmode="numeric"
      autocomplete="one-time-code"
      maxlength="6"
      :aria-label="`Chiffre ${i + 1}`"
      class="h-14 w-full min-w-0 rounded-lg border bg-white text-center text-2xl font-semibold text-neutral-900 outline-none transition focus:border-primary-600 focus:ring-3 focus:ring-primary-50 disabled:opacity-60"
      :class="invalid ? 'border-danger-700' : 'border-neutral-200'"
      @input="onInput(i, $event)"
      @keydown="onKeydown(i, $event)"
      @focus="($event.target as HTMLInputElement).select()"
    />
  </div>
</template>
