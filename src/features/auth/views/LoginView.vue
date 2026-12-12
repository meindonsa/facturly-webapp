<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/core/stores/auth'
import { toApiError } from '@/core/http/errors'
import type { MfaChallenge } from '@/shared/types/auth'
import AppInput from '@/shared/components/AppInput.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppAlert from '@/shared/components/AppAlert.vue'
import CodeInput from '@/shared/components/CodeInput.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const email = ref(typeof route.query.email === 'string' ? route.query.email : '')
const password = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

// Deuxième étape (MFA)
const challenge = ref<MfaChallenge | null>(null)
const code = ref('')
const codeInput = ref<InstanceType<typeof CodeInput> | null>(null)
const resendInfo = ref<string | null>(null)
const cooldown = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

const codeText = computed(() =>
  challenge.value?.method === 'AUTHENTICATOR'
    ? 'Saisissez le code à 6 chiffres affiché par votre application d’authentification.'
    : `Saisissez le code à 6 chiffres envoyé à ${challenge.value?.emailHint ?? 'votre adresse e-mail'}. Il est valable 10 minutes.`,
)

async function goToApp() {
  const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/app') ? route.query.redirect : '/app'
  await router.replace(redirect)
}

async function submitCredentials() {
  error.value = null
  loading.value = true
  try {
    const next = await auth.login({ email: email.value, password: password.value })
    if (next) {
      challenge.value = next
      startCooldown()
      await nextTick()
      codeInput.value?.focus()
    } else {
      await goToApp()
    }
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}

async function submitCode() {
  if (!challenge.value || code.value.length !== 6 || loading.value) return
  error.value = null
  loading.value = true
  try {
    await auth.verifyMfa(challenge.value.challengeId, code.value)
    await goToApp()
  } catch (e) {
    error.value = toApiError(e).message
    code.value = ''
    await nextTick()
    codeInput.value?.focus()
  } finally {
    loading.value = false
  }
}

function startCooldown(seconds = 30) {
  cooldown.value = seconds
  clearInterval(timer)
  timer = setInterval(() => {
    cooldown.value -= 1
    if (cooldown.value <= 0) clearInterval(timer)
  }, 1000)
}

async function resend() {
  if (!challenge.value || cooldown.value > 0) return
  error.value = null
  try {
    await auth.resendMfa(challenge.value.challengeId)
    resendInfo.value = 'Un nouveau code vient de vous être envoyé.'
    startCooldown()
  } catch (e) {
    error.value = toApiError(e).message
  }
}

function backToCredentials() {
  challenge.value = null
  code.value = ''
  error.value = null
  resendInfo.value = null
}

onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <!-- Étape 1 : identifiants -->
  <form v-if="!challenge" class="space-y-5" novalidate @submit.prevent="submitCredentials">
    <div>
      <h1 class="text-[1.7rem] font-semibold tracking-tight">Bon retour parmi nous</h1>
      <p class="mt-1.5 text-neutral-500">Connectez-vous pour accéder à vos factures.</p>
    </div>

    <AppAlert v-if="auth.notice && !error" type="info">{{ auth.notice }}</AppAlert>
    <AppAlert v-if="error">{{ error }}</AppAlert>

    <AppInput v-model="email" label="Adresse e-mail" type="email" autocomplete="email" icon="bx-envelope" placeholder="vous@exemple.com" required />
    <AppInput v-model="password" label="Mot de passe" type="password" autocomplete="current-password" icon="bx-lock-alt" required>
      <template #aside>
        <RouterLink :to="{ name: 'forgot-password' }" class="text-[13px] font-medium text-primary-600 hover:underline">Mot de passe oublié ?</RouterLink>
      </template>
    </AppInput>

    <AppButton type="submit" block :loading="loading" :disabled="!email || !password">Se connecter</AppButton>

    <p class="text-center text-sm text-neutral-500">
      Pas encore de compte ?
      <RouterLink :to="{ name: 'register' }" class="font-medium text-primary-600 hover:underline">Créer un compte</RouterLink>
    </p>
  </form>

  <!-- Étape 2 : code MFA -->
  <form v-else class="space-y-5" novalidate @submit.prevent="submitCode">
    <button type="button" class="-ml-1 flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-800" @click="backToCredentials">
      <i aria-hidden="true" class="bx bx-left-arrow-alt text-lg" />Retour
    </button>
    <div>
      <div class="mb-4 grid size-12 place-items-center rounded-xl bg-primary-50 text-2xl text-primary-600">
        <i aria-hidden="true" class="bx" :class="challenge.method === 'AUTHENTICATOR' ? 'bx-mobile-alt' : 'bx-envelope'" />
      </div>
      <h1 class="text-[1.7rem] font-semibold tracking-tight">Vérification en deux étapes</h1>
      <p class="mt-1.5 text-neutral-500">{{ codeText }}</p>
    </div>

    <AppAlert v-if="error">{{ error }}</AppAlert>
    <AppAlert v-else-if="resendInfo" type="success">{{ resendInfo }}</AppAlert>

    <CodeInput ref="codeInput" v-model="code" :disabled="loading" :invalid="!!error" @complete="submitCode" />

    <AppButton type="submit" block :loading="loading" :disabled="code.length !== 6">Vérifier</AppButton>

    <p v-if="challenge.method === 'EMAIL'" class="text-center text-sm text-neutral-500">
      Vous n’avez rien reçu ?
      <button type="button" class="font-medium text-primary-600 hover:underline disabled:text-neutral-400 disabled:no-underline" :disabled="cooldown > 0" @click="resend">
        {{ cooldown > 0 ? `Renvoyer le code (${cooldown} s)` : 'Renvoyer le code' }}
      </button>
    </p>
  </form>
</template>
