<script setup lang="ts">
import { ref } from 'vue'
import { toApiError } from '@/core/http/errors'
import AppAlert from '@/shared/components/AppAlert.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'
import SectionCard from '@/shared/components/SectionCard.vue'
import { PASSWORD_MIN, usePasswordRules } from '@/features/auth/composables/usePasswordRules'
import { profileApi } from '../api'

const emit = defineEmits<{ changed: [] }>()

const current = ref('')
const password = ref('')
const confirm = ref('')
const { tooShort, mismatch, valid } = usePasswordRules(password, confirm)
const saving = ref(false)
const error = ref<string | null>(null)
const success = ref<string | null>(null)

async function save() {
  error.value = null
  success.value = null
  if (!current.value) {
    error.value = 'Saisissez votre mot de passe actuel.'
    return
  }
  if (!valid.value) return
  saving.value = true
  try {
    const res = await profileApi.changePassword(current.value, password.value)
    success.value = res.message
    current.value = password.value = confirm.value = ''
    emit('changed')
  } catch (e) {
    const err = toApiError(e)
    error.value = err.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <SectionCard title="Mot de passe" description="Changer de mot de passe déconnecte vos autres appareils.">
    <form class="grid gap-4" novalidate @submit.prevent="save">
      <AppInput v-model="current" label="Mot de passe actuel" type="password" autocomplete="current-password" />
      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput
          v-model="password"
          label="Nouveau mot de passe"
          type="password"
          autocomplete="new-password"
          :hint="`Au moins ${PASSWORD_MIN} caractères.`"
          :error="tooShort ? `Au moins ${PASSWORD_MIN} caractères.` : null"
        />
        <AppInput
          v-model="confirm"
          label="Confirmer le mot de passe"
          type="password"
          autocomplete="new-password"
          :error="mismatch ? 'Les mots de passe ne correspondent pas.' : null"
        />
      </div>
      <AppAlert v-if="error">{{ error }}</AppAlert>
      <AppAlert v-else-if="success" type="success">{{ success }}</AppAlert>
      <div class="flex justify-end">
        <AppButton type="submit" :loading="saving" :disabled="!current || !valid">Changer le mot de passe</AppButton>
      </div>
    </form>
  </SectionCard>
</template>
