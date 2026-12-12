import { computed, type Ref } from 'vue'

// L'API exige au moins 8 caractères (auth.schema.ts)
export const PASSWORD_MIN = 8

export function usePasswordRules(password: Ref<string>, confirm: Ref<string>) {
  const tooShort = computed(() => password.value.length > 0 && password.value.length < PASSWORD_MIN)
  const mismatch = computed(() => confirm.value.length > 0 && confirm.value !== password.value)
  const valid = computed(() => password.value.length >= PASSWORD_MIN && password.value === confirm.value)
  return { tooShort, mismatch, valid }
}
