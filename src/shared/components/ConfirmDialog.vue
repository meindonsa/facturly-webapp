<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import AppButton from './AppButton.vue'

withDefaults(
  defineProps<{
    title: string
    confirmLabel: string
    tone?: 'success' | 'danger' | 'primary'
    icon?: string
    loading?: boolean
  }>(),
  { tone: 'primary', icon: 'bx-help-circle', loading: false },
)
const emit = defineEmits<{ confirm: []; cancel: [] }>()

const TONES = {
  success: { icon: 'bg-success-50 text-success-700', button: '!bg-success-700' },
  danger: { icon: 'bg-danger-50 text-danger-700', button: '!bg-danger-700' },
  primary: { icon: 'bg-primary-50 text-primary-600', button: '' },
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('cancel')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 grid place-items-end bg-navy-900/35 p-0 sm:place-items-center sm:p-4" @click.self="emit('cancel')">
      <div role="alertdialog" aria-modal="true" :aria-label="title" class="w-full rounded-t-2xl bg-white p-6 shadow-2xl sm:max-w-md sm:rounded-2xl">
        <div class="grid size-12 place-items-center rounded-xl text-2xl" :class="TONES[tone].icon"><i aria-hidden="true" class="bx" :class="icon" /></div>
        <h3 class="mt-4 text-lg font-semibold">{{ title }}</h3>
        <div class="mt-1.5 text-neutral-500"><slot /></div>
        <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AppButton variant="outline" :disabled="loading" @click="emit('cancel')">Retour</AppButton>
          <AppButton :class="TONES[tone].button" :loading="loading" @click="emit('confirm')">{{ confirmLabel }}</AppButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>
