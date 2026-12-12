<script setup lang="ts">
withDefaults(defineProps<{ type?: 'error' | 'success' | 'info' | 'warning' }>(), { type: 'error' })

const STYLES = {
  error: { box: 'bg-danger-50 text-danger-700', icon: 'bx-error-circle' },
  success: { box: 'bg-success-50 text-success-700', icon: 'bx-check-circle' },
  info: { box: 'bg-primary-50 text-primary-800', icon: 'bx-info-circle' },
  warning: { box: 'bg-warning-50 text-warning-700', icon: 'bx-time-five' },
}
</script>

<template>
  <div role="alert" class="flex items-start gap-2.5 rounded-lg px-3.5 py-3 text-sm" :class="STYLES[type].box">
    <i aria-hidden="true" class="bx mt-px text-lg" :class="STYLES[type].icon" />
    <div class="flex-1"><slot /></div>
  </div>
</template>
