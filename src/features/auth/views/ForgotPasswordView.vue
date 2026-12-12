<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/core/stores/auth'
import { toApiError } from '@/core/http/errors'
import AppInput from '@/shared/components/AppInput.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppAlert from '@/shared/components/AppAlert.vue'

const auth = useAuthStore()
const email = ref('')
const loading = ref(false)
const error = ref<string | null>(null)
const sent = ref(false)

async function submit() {
  error.value = null
  loading.value = true
  try {
    await auth.forgotPassword(email.value)
    sent.value = true
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div v-if="sent" class="text-center">
    <div class="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-primary-50 text-3xl text-primary-600"><i aria-hidden="true" class="bx bx-envelope" /></div>
    <h1 class="text-[1.7rem] font-semibold tracking-tight">Vérifiez vos e-mails</h1>
    <p class="mt-2 text-neutral-500">
      Si un compte existe pour <b class="text-neutral-800">{{ email }}</b>, vous allez recevoir un lien pour choisir un nouveau mot de passe. Il est valable 1 heure.
    </p>
    <AppButton :to="{ name: 'login' }" class="mt-7" variant="outline" block>Retour à la connexion</AppButton>
  </div>

  <form v-else class="space-y-5" novalidate @submit.prevent="submit">
    <RouterLink :to="{ name: 'login' }" class="-ml-1 flex w-fit items-center gap-1 text-sm text-neutral-500 hover:text-neutral-800">
      <i aria-hidden="true" class="bx bx-left-arrow-alt text-lg" />Retour à la connexion
    </RouterLink>
    <div>
      <h1 class="text-[1.7rem] font-semibold tracking-tight">Mot de passe oublié</h1>
      <p class="mt-1.5 text-neutral-500">Saisissez votre adresse e-mail, nous vous enverrons un lien pour en choisir un nouveau.</p>
    </div>
    <AppAlert v-if="error">{{ error }}</AppAlert>
    <AppInput v-model="email" label="Adresse e-mail" type="email" autocomplete="email" icon="bx-envelope" required />
    <AppButton type="submit" block :loading="loading" :disabled="!email">Envoyer le lien</AppButton>
  </form>
</template>
