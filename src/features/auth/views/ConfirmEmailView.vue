<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/core/stores/auth'
import { toApiError } from '@/core/http/errors'
import AppButton from '@/shared/components/AppButton.vue'

// Lien reçu après l'inscription : la confirmation part dès l'ouverture de la page
const auth = useAuthStore()
const route = useRoute()

const status = ref<'loading' | 'done' | 'error'>('loading')
const error = ref('')

async function confirm() {
  status.value = 'loading'
  try {
    const token = route.query.token
    if (typeof token !== 'string' || !token) throw new Error()
    await auth.confirmEmail(token)
    status.value = 'done'
  } catch (e) {
    error.value = route.query.token ? toApiError(e).message : 'Ce lien est incomplet.'
    status.value = 'error'
  }
}

onMounted(confirm)
</script>

<template>
  <div class="text-center" aria-live="polite">
    <template v-if="status === 'loading'">
      <h1 class="text-[1.7rem] font-semibold tracking-tight">Confirmation en cours…</h1>
      <p class="mt-2 text-neutral-500">Cela ne prend que quelques secondes.</p>
    </template>

    <template v-else-if="status === 'done'">
      <div class="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-success-50 text-3xl text-success-700"><i aria-hidden="true" class="bx bx-check" /></div>
      <h1 class="text-[1.7rem] font-semibold tracking-tight">Adresse confirmée</h1>
      <p class="mt-2 text-neutral-500">Votre compte est prêt. Vous pouvez vous connecter, ici ou dans l’application mobile.</p>
      <AppButton :to="{ name: 'login' }" class="mt-7" block>Se connecter</AppButton>
    </template>

    <template v-else>
      <div class="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-danger-50 text-3xl text-danger-700"><i aria-hidden="true" class="bx bx-link-alt" /></div>
      <h1 class="text-[1.7rem] font-semibold tracking-tight">Adresse non confirmée</h1>
      <p class="mt-2 text-neutral-500">{{ error }}</p>
      <p class="mt-2 text-neutral-500">Pour recevoir un nouveau lien, connectez-vous avec l’adresse et le mot de passe de votre inscription.</p>
      <AppButton class="mt-7" block @click="confirm">Réessayer</AppButton>
      <RouterLink :to="{ name: 'login' }" class="mt-4 block font-medium text-primary-600 hover:underline">Aller à la connexion</RouterLink>
    </template>
  </div>
</template>
