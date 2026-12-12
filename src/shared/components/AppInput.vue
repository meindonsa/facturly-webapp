<script setup lang="ts">
import { computed, ref, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    type?: 'text' | 'email' | 'password' | 'tel'
    autocomplete?: string
    placeholder?: string
    hint?: string
    error?: string | null
    required?: boolean
    optional?: boolean
    icon?: string
  }>(),
  { type: 'text', autocomplete: undefined, placeholder: undefined, hint: undefined, error: null, required: false, optional: false, icon: undefined },
)

const model = defineModel<string>({ default: '' })
const id = useId()
const reveal = ref(false)
const inputType = computed(() => (props.type === 'password' && reveal.value ? 'text' : props.type))
</script>

<template>
  <div>
    <div class="mb-1.5 flex items-baseline justify-between">
      <label :for="id" class="text-sm font-medium text-neutral-700">{{ label }}</label>
      <span v-if="optional" class="text-xs text-neutral-400">Facultatif</span>
      <slot name="aside" />
    </div>
    <div
      class="flex h-11 items-center gap-2 rounded-lg border bg-white px-3 transition focus-within:border-primary-600 focus-within:ring-3 focus-within:ring-primary-50"
      :class="error ? 'border-danger-700' : 'border-neutral-200'"
    >
      <i aria-hidden="true" v-if="icon" class="bx text-lg text-neutral-400" :class="icon" />
      <input
        :id="id"
        v-model.trim="model"
        :type="inputType"
        :autocomplete="autocomplete"
        :placeholder="placeholder"
        :required="required"
        :aria-invalid="!!error"
        class="h-full min-w-0 flex-1 bg-transparent text-[15px] text-neutral-900 outline-none placeholder:text-neutral-400"
      />
      <button
        v-if="type === 'password'"
        type="button"
        class="text-xl text-neutral-400 hover:text-neutral-600"
        :aria-label="reveal ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
        @click="reveal = !reveal"
      >
        <i aria-hidden="true" class="bx" :class="reveal ? 'bx-hide' : 'bx-show'" />
      </button>
    </div>
    <p v-if="error" class="mt-1.5 text-[13px] text-danger-700">{{ error }}</p>
    <p v-else-if="hint" class="mt-1.5 text-[13px] text-neutral-500">{{ hint }}</p>
  </div>
</template>
