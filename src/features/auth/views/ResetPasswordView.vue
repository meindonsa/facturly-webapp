<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/core/stores/auth'
import { toApiError } from '@/core/http/errors'
import AppInput from '@/shared/components/AppInput.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppAlert from '@/shared/components/AppAlert.vue'
import { PASSWORD_MIN, usePasswordRules } from '../composables/usePasswordRules'

// Même écran pour la réinitialisation, l'invitation d'un collaborateur
// et le premier mot de passe d'un OWNER créé par un ADMIN (même lien côté API)
const auth = useAuthStore()
const route = useRoute()
const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''))

const password = ref('')
const confirm = ref('')
const loading = ref(false)
const error = ref<string | null>(null)
const done = ref(false)
const { tooShort, mismatch, valid } = usePasswordRules(password, confirm)

async function submit() {
  if (!valid.value) return
  error.value = null
  loading.value = true
  try {
    await auth.resetPassword(token.value, password.value)
    // Un mot de passe changé ferme toutes les sessions côté API
    await auth.logout()
    done.value = true
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div v-if="!token" class="text-center">
    <div class="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-danger-50 text-3xl text-danger-700"><i aria-hidden="true" class="bx bx-link-alt" /></div>
    <h1 class="text-[1.7rem] font-semibold tracking-tight">Lien incomplet</h1>
    <p class="mt-2 text-neutral-500">Ce lien ne contient pas de code de sécurité. Ouvrez le lien reçu par e-mail, ou demandez-en un nouveau.</p>
    <AppButton :to="{ name: 'forgot-password' }" class="mt-7" block>Demander un nouveau lien</AppButton>
  </div>

  <div v-else-if="done" class="text-center">
    <div class="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-success-50 text-3xl text-success-700"><i aria-hidden="true" class="bx bx-check" /></div>
    <h1 class="text-[1.7rem] font-semibold tracking-tight">Mot de passe enregistré</h1>
    <p class="mt-2 text-neutral-500">Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.</p>
    <AppButton :to="{ name: 'login' }" class="mt-7" block>Se connecter</AppButton>
  </div>

  <form v-else class="space-y-5" novalidate @submit.prevent="submit">
    <div>
      <h1 class="text-[1.7rem] font-semibold tracking-tight">Choisissez votre mot de passe</h1>
      <p class="mt-1.5 text-neutral-500">Il vous servira à vous connecter à Facturly.</p>
    </div>
    <AppAlert v-if="error">
      {{ error }}
      <RouterLink :to="{ name: 'forgot-password' }" class="mt-1 block font-medium underline">Demander un nouveau lien</RouterLink>
    </AppAlert>
    <AppInput
      v-model="password"
      label="Nouveau mot de passe"
      type="password"
      autocomplete="new-password"
      :hint="`Au moins ${PASSWORD_MIN} caractères.`"
      :error="tooShort ? `Le mot de passe doit faire au moins ${PASSWORD_MIN} caractères.` : null"
      required
    />
    <AppInput
      v-model="confirm"
      label="Confirmer le mot de passe"
      type="password"
      autocomplete="new-password"
      :error="mismatch ? 'Les mots de passe ne correspondent pas.' : null"
      required
    />
    <AppButton type="submit" block :loading="loading" :disabled="!valid">Enregistrer</AppButton>
  </form>
</template>
