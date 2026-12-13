<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'

defineProps<{ title: string; description?: string }>()
const emit = defineEmits<{ close: [] }>()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 grid place-items-end bg-navy-900/35 sm:place-items-center sm:p-4" @click.self="emit('close')">
      <div role="dialog" aria-modal="true" :aria-label="title" class="max-h-dvh w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:max-w-lg sm:rounded-2xl">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h3 class="text-lg font-semibold">{{ title }}</h3>
            <p v-if="description" class="mt-1 text-sm text-neutral-500">{{ description }}</p>
          </div>
          <button type="button" class="-mt-1 -mr-2 grid size-9 place-items-center rounded-lg text-xl text-neutral-400 hover:bg-neutral-100" aria-label="Fermer" @click="emit('close')">
            <i aria-hidden="true" class="bx bx-x" />
          </button>
        </div>
        <div class="mt-5"><slot /></div>
      </div>
    </div>
  </Teleport>
</template>
