<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

withDefaults(
  defineProps<{
    variant?: 'primary' | 'outline' | 'ghost' | 'coral'
    type?: 'button' | 'submit'
    loading?: boolean
    disabled?: boolean
    block?: boolean
    icon?: string
    /** Rend un lien de navigation stylé comme un bouton */
    to?: RouteLocationRaw
  }>(),
  { variant: 'primary', type: 'button', loading: false, disabled: false, block: false, icon: undefined, to: undefined },
)

const VARIANTS = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700',
  coral: 'bg-coral-500 text-white hover:brightness-95',
  outline: 'border border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50',
  ghost: 'text-neutral-700 hover:bg-neutral-100',
}
</script>

<template>
  <component
    :is="to ? 'RouterLink' : 'button'"
    :to="to"
    :type="to ? undefined : type"
    :disabled="to ? undefined : disabled || loading"
    class="inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 whitespace-nowrap text-[15px] font-medium transition disabled:cursor-not-allowed disabled:opacity-60"
    :class="[VARIANTS[variant], block && 'w-full']"
  >
    <i aria-hidden="true" v-if="loading" class="bx bx-loader-alt bx-spin text-lg" />
    <i aria-hidden="true" v-else-if="icon" class="bx text-lg" :class="icon" />
    <slot />
  </component>
</template>
