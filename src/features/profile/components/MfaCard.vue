<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/core/stores/auth'
import { toApiError } from '@/core/http/errors'
import AppAlert from '@/shared/components/AppAlert.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'
import CodeInput from '@/shared/components/CodeInput.vue'
import ConfirmDialog from '@/shared/components/ConfirmDialog.vue'
import SectionCard from '@/shared/components/SectionCard.vue'
import { formatDate } from '@/shared/utils/format'
import type { MfaMethod } from '@/shared/types/auth'
import type { AuthenticatorSetup, MfaSettings } from '@/shared/types/profile'
import { profileApi } from '../api'

const auth = useAuthStore()
const mfa = ref<MfaSettings | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const success = ref<string | null>(null)
const busy = ref(false)

const METHODS: Record<MfaMethod, { label: string; icon: string; text: string }> = {
  EMAIL: { label: 'Code par e-mail', icon: 'bx-envelope', text: '' },
  AUTHENTICATOR: { label: 'Application d’authentification', icon: 'bx-mobile-alt', text: 'Google Authenticator, Microsoft Authenticator…' },
}
const allowed = computed(() => (mfa.value ? (Object.keys(METHODS) as MfaMethod[]).filter((m) => mfa.value!.platform.methods[m]) : []))

async function load() {
  try {
    mfa.value = await profileApi.mfa()
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}
onMounted(load)

async function choose(method: MfaMethod) {
  if (!mfa.value || method === mfa.value.effectiveMethod) return
  if (method === 'AUTHENTICATOR' && !mfa.value.authenticator.configured) return startSetup()
  busy.value = true
  error.value = success.value = null
  try {
    mfa.value = await profileApi.setMfaMethod(method)
    success.value = `Méthode enregistrée : ${METHODS[method].label.toLowerCase()}.`
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    busy.value = false
  }
}

// Configuration de l'application : QR code, puis un premier code pour confirmer
const setup = ref<AuthenticatorSetup | null>(null)
const code = ref('')
const codeError = ref<string | null>(null)
const copied = ref(false)

async function startSetup(currentPassword?: string): Promise<boolean> {
  busy.value = true
  error.value = success.value = null
  try {
    setup.value = await profileApi.startAuthenticator(currentPassword)
    code.value = ''
    codeError.value = null
    return true
  } catch (e) {
    const message = toApiError(e).message
    if (passwordAction.value) passwordError.value = message
    else error.value = message
    return false
  } finally {
    busy.value = false
  }
}

async function confirmSetup() {
  if (code.value.length !== 6) return
  busy.value = true
  codeError.value = null
  try {
    mfa.value = await profileApi.confirmAuthenticator(code.value)
    setup.value = null
    success.value = 'Application configurée : elle vous donnera vos codes de connexion.'
  } catch (e) {
    codeError.value = toApiError(e).message
    code.value = ''
  } finally {
    busy.value = false
  }
}

async function copySecret() {
  if (!setup.value) return
  await navigator.clipboard?.writeText(setup.value.secret).catch(() => {})
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}

// Retirer ou remplacer l'application : le mot de passe est demandé (une session ouverte ne suffit pas)
const passwordAction = ref<'remove' | 'replace' | null>(null)
const password = ref('')
const passwordError = ref<string | null>(null)

function askPassword(action: 'remove' | 'replace') {
  password.value = ''
  passwordError.value = null
  passwordAction.value = action
}

async function confirmWithPassword() {
  if (!password.value) {
    passwordError.value = 'Saisissez votre mot de passe'
    return
  }
  if (passwordAction.value === 'replace') {
    if (await startSetup(password.value)) passwordAction.value = null
    return
  }
  busy.value = true
  error.value = success.value = null
  passwordError.value = null
  try {
    mfa.value = await profileApi.removeAuthenticator(password.value)
    passwordAction.value = null
    success.value = 'Application retirée.'
  } catch (e) {
    passwordError.value = toApiError(e).message
  } finally {
    busy.value = false
  }
}

/** Secret affiché par groupes de 4 pour la saisie à la main */
const groupedSecret = computed(() => setup.value?.secret.match(/.{1,4}/g)?.join(' ') ?? '')
</script>

<template>
  <SectionCard title="Double authentification" description="Un code est demandé en plus du mot de passe à chaque connexion.">
    <div v-if="loading" class="h-24 animate-pulse rounded-lg bg-neutral-100" />
    <AppAlert v-else-if="!mfa">{{ error }}</AppAlert>

    <div v-else class="grid gap-4">
      <div
        class="flex items-start gap-3 rounded-xl px-4 py-3 text-sm"
        :class="mfa.platform.enabled ? 'bg-success-50 text-success-700' : 'bg-neutral-100 text-neutral-600'"
      >
        <i aria-hidden="true" class="bx mt-px text-lg" :class="mfa.platform.enabled ? 'bx-shield-quarter' : 'bx-shield'" />
        <p v-if="mfa.platform.enabled">
          <strong>Activée.</strong> À chaque connexion, saisissez le code reçu
          {{ mfa.effectiveMethod === 'EMAIL' ? `par e-mail (${auth.user?.email})` : 'dans votre application d’authentification' }}.
        </p>
        <p v-else>
          <strong>Pas encore activée sur Facturly.</strong> Votre choix ci-dessous s’appliquera dès qu’elle le sera.
        </p>
      </div>

      <fieldset v-if="!setup" :disabled="busy" class="grid gap-2">
        <legend class="mb-2 text-sm font-medium text-neutral-700">Méthode</legend>
        <label
          v-for="m in allowed"
          :key="m"
          class="flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition"
          :class="mfa.effectiveMethod === m ? 'border-primary-600 bg-primary-50/50' : 'border-neutral-200 hover:bg-neutral-50'"
        >
          <input type="radio" name="mfa-method" class="size-4 accent-primary-600" :checked="mfa.effectiveMethod === m" @change="choose(m)" />
          <i aria-hidden="true" class="bx text-xl text-neutral-500" :class="METHODS[m].icon" />
          <span class="min-w-0 flex-1">
            <span class="block font-medium">
              {{ METHODS[m].label }}
              <span v-if="mfa.platform.defaultMethod === m" class="ml-1 text-xs font-normal text-neutral-400">par défaut</span>
            </span>
            <span class="block text-sm text-neutral-500">
              <template v-if="m === 'EMAIL'">Envoyé à {{ auth.user?.email }}</template>
              <template v-else-if="mfa.authenticator.configured && mfa.authenticator.confirmedAt">Configurée le {{ formatDate(mfa.authenticator.confirmedAt) }}</template>
              <template v-else>{{ METHODS[m].text }} À configurer.</template>
            </span>
          </span>
        </label>
        <p v-if="allowed.length === 0" class="text-sm text-neutral-500">Aucune méthode n’est autorisée pour le moment.</p>
      </fieldset>

      <div v-if="!setup && mfa.platform.methods.AUTHENTICATOR && mfa.authenticator.configured" class="flex flex-wrap gap-2">
        <AppButton variant="outline" class="!h-9 !px-3 text-sm" icon="bx-refresh" :disabled="busy" @click="askPassword('replace')">Changer de téléphone</AppButton>
        <AppButton variant="ghost" class="!h-9 !px-3 text-sm !text-danger-700" :disabled="busy" @click="askPassword('remove')">Retirer l’application</AppButton>
      </div>

      <!-- Configuration de l'application -->
      <div v-if="setup" class="rounded-xl border border-neutral-200 p-4 sm:p-5">
        <h3 class="font-semibold">Configurer l’application</h3>
        <div class="mt-4 grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
          <img :src="setup.qrCode" alt="QR code à scanner avec l’application d’authentification" width="160" height="160" class="mx-auto rounded-lg border border-neutral-100" />
          <ol class="grid content-start gap-3 text-sm text-neutral-600">
            <li><strong class="text-neutral-900">1.</strong> Ouvrez votre application d’authentification et scannez ce QR code.</li>
            <li>
              <strong class="text-neutral-900">2.</strong> Pas de caméra ? Saisissez cette clé :
              <span class="mt-1 flex items-center gap-2">
                <code class="rounded-md bg-neutral-100 px-2 py-1 font-mono text-[13px] tracking-wide text-neutral-900">{{ groupedSecret }}</code>
                <button type="button" class="text-primary-600 hover:underline" @click="copySecret">{{ copied ? 'Copiée' : 'Copier' }}</button>
              </span>
            </li>
            <li><strong class="text-neutral-900">3.</strong> Saisissez le code à 6 chiffres affiché :</li>
          </ol>
        </div>
        <div class="mt-4 grid gap-3">
          <CodeInput v-model="code" :disabled="busy" :invalid="!!codeError" @complete="confirmSetup" />
          <AppAlert v-if="codeError">{{ codeError }}</AppAlert>
          <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AppButton variant="outline" :disabled="busy" @click="setup = null">Annuler</AppButton>
            <AppButton :loading="busy" :disabled="code.length !== 6" @click="confirmSetup">Valider</AppButton>
          </div>
        </div>
      </div>

      <AppAlert v-if="error">{{ error }}</AppAlert>
      <AppAlert v-else-if="success" type="success">{{ success }}</AppAlert>
    </div>

    <ConfirmDialog
      v-if="passwordAction"
      :title="passwordAction === 'remove' ? 'Retirer l’application ?' : 'Changer de téléphone ?'"
      :confirm-label="passwordAction === 'remove' ? 'Retirer' : 'Continuer'"
      :tone="passwordAction === 'remove' ? 'danger' : 'primary'"
      icon="bx-mobile-alt"
      :loading="busy"
      @confirm="confirmWithPassword"
      @cancel="passwordAction = null"
    >
      <p>
        {{ passwordAction === 'remove' ? 'Vos codes seront de nouveau envoyés par e-mail.' : 'L’application actuelle ne fonctionnera plus une fois la nouvelle configurée.' }}
        Confirmez avec votre mot de passe.
      </p>
      <form class="mt-4 text-left" @submit.prevent="confirmWithPassword">
        <AppInput v-model="password" label="Mot de passe" type="password" autocomplete="current-password" :error="passwordError" />
      </form>
    </ConfirmDialog>
  </SectionCard>
</template>
