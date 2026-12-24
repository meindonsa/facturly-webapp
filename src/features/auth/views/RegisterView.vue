<script setup lang="ts">
import { computed, reactive, ref, toRef } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/core/stores/auth'
import { toApiError } from '@/core/http/errors'
import AppInput from '@/shared/components/AppInput.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppAlert from '@/shared/components/AppAlert.vue'
import { PASSWORD_MIN, usePasswordRules } from '../composables/usePasswordRules'

const auth = useAuthStore()
const route = useRoute()

const form = reactive({
  firstName: '',
  lastName: '',
  // Adresse saisie dans la bannière de la landing
  email: typeof route.query.email === 'string' ? route.query.email.trim() : '',
  password: '',
  confirm: '',
  orgName: '',
  orgEmail: '',
  orgPhone: '',
  orgAddress: '',
  terms: false,
})
const loading = ref(false)
const error = ref<string | null>(null)
const done = ref(false)

const { tooShort, mismatch, valid } = usePasswordRules(toRef(form, 'password'), toRef(form, 'confirm'))
const canSubmit = computed(
  () => !!form.firstName && !!form.lastName && !!form.email && !!form.orgName && valid.value && form.terms,
)

async function submit() {
  if (!canSubmit.value) return
  error.value = null
  loading.value = true
  try {
    await auth.register({
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      password: form.password,
      organization: {
        name: form.orgName,
        // Champs facultatifs : on ne les envoie pas vides (l'API valide le format de l'e-mail)
        ...(form.orgEmail && { email: form.orgEmail }),
        ...(form.orgPhone && { phone: form.orgPhone }),
        ...(form.orgAddress && { address: form.orgAddress }),
      },
    })
    done.value = true
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div v-if="done" class="text-center">
    <div class="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-success-50 text-3xl text-success-700"><i aria-hidden="true" class="bx bx-envelope" /></div>
    <h1 class="text-[1.7rem] font-semibold tracking-tight">Vérifiez vos e-mails</h1>
    <p class="mt-2 text-neutral-500">Ouvrez le lien envoyé à {{ form.email }} pour terminer votre inscription. Il est valable 72 heures.</p>
    <AppButton :to="{ name: 'login', query: { email: form.email } }" class="mt-7" block>Aller à la connexion</AppButton>
  </div>

  <form v-else class="space-y-5" novalidate @submit.prevent="submit">
    <div>
      <h1 class="text-[1.7rem] font-semibold tracking-tight">Créer votre compte</h1>
      <p class="mt-1.5 text-neutral-500">Quelques informations sur vous et votre entreprise.</p>
    </div>

    <AppAlert v-if="error">{{ error }}</AppAlert>

    <fieldset class="space-y-4">
      <legend class="mb-3 text-xs font-semibold tracking-wider text-neutral-400 uppercase">Vous</legend>
      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput v-model="form.firstName" label="Prénom" autocomplete="given-name" required />
        <AppInput v-model="form.lastName" label="Nom" autocomplete="family-name" required />
      </div>
      <AppInput v-model="form.email" label="Adresse e-mail" type="email" autocomplete="email" icon="bx-envelope" required />
      <AppInput
        v-model="form.password"
        label="Mot de passe"
        type="password"
        autocomplete="new-password"
        :hint="`Au moins ${PASSWORD_MIN} caractères.`"
        :error="tooShort ? `Le mot de passe doit faire au moins ${PASSWORD_MIN} caractères.` : null"
        required
      />
      <AppInput
        v-model="form.confirm"
        label="Confirmer le mot de passe"
        type="password"
        autocomplete="new-password"
        :error="mismatch ? 'Les mots de passe ne correspondent pas.' : null"
        required
      />
    </fieldset>

    <hr class="border-neutral-100" />

    <fieldset class="space-y-4">
      <legend class="mb-3 text-xs font-semibold tracking-wider text-neutral-400 uppercase">Votre entreprise</legend>
      <AppInput v-model="form.orgName" label="Nom de l’entreprise" autocomplete="organization" icon="bx-buildings" required />
      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput v-model="form.orgPhone" label="Téléphone" type="tel" autocomplete="tel" optional />
        <AppInput v-model="form.orgEmail" label="E-mail de l’entreprise" type="email" optional />
      </div>
      <AppInput v-model="form.orgAddress" label="Adresse" autocomplete="street-address" optional />
    </fieldset>

    <label class="flex items-start gap-3 text-sm text-neutral-600">
      <input v-model="form.terms" type="checkbox" class="mt-0.5 size-4 accent-primary-600" />
      <span>J’accepte les <a href="/conditions" target="_blank" class="font-medium text-primary-600 hover:underline">conditions d’utilisation</a> de Facturly.</span>
    </label>

    <AppButton type="submit" block :loading="loading" :disabled="!canSubmit">Créer mon compte</AppButton>

    <p class="text-center text-sm text-neutral-500">
      Déjà inscrit ?
      <RouterLink :to="{ name: 'login' }" class="font-medium text-primary-600 hover:underline">Se connecter</RouterLink>
    </p>
  </form>
</template>
