<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useAuthStore } from '@/core/stores/auth'
import { toApiError } from '@/core/http/errors'
import AppAlert from '@/shared/components/AppAlert.vue'
import AppButton from '@/shared/components/AppButton.vue'
import AppInput from '@/shared/components/AppInput.vue'
import SectionCard from '@/shared/components/SectionCard.vue'
import { profileApi } from '../api'

const auth = useAuthStore()
const form = reactive({ firstName: auth.user?.firstName ?? '', lastName: auth.user?.lastName ?? '' })
const errors = reactive<{ firstName: string | null; lastName: string | null }>({ firstName: null, lastName: null })
const saving = ref(false)
const error = ref<string | null>(null)
const saved = ref(false)
const dirty = computed(() => form.firstName !== auth.user?.firstName || form.lastName !== auth.user?.lastName)

function reset() {
  form.firstName = auth.user?.firstName ?? ''
  form.lastName = auth.user?.lastName ?? ''
}

async function save() {
  saved.value = false
  error.value = null
  errors.firstName = form.firstName ? null : 'Le prénom est requis.'
  errors.lastName = form.lastName ? null : 'Le nom est requis.'
  if (errors.firstName || errors.lastName) return
  saving.value = true
  try {
    const me = await profileApi.update({ ...form })
    auth.updateUser({ firstName: me.firstName, lastName: me.lastName })
    saved.value = true
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <SectionCard title="Informations personnelles">
    <form class="grid gap-4" novalidate @submit.prevent="save">
      <div class="grid gap-4 sm:grid-cols-2">
        <AppInput v-model="form.firstName" label="Prénom" autocomplete="given-name" :error="errors.firstName" />
        <AppInput v-model="form.lastName" label="Nom" autocomplete="family-name" :error="errors.lastName" />
      </div>
      <div>
        <div class="mb-1.5 text-sm font-medium text-neutral-700">Adresse e-mail</div>
        <div class="flex h-11 items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 text-[15px] text-neutral-600">
          <i aria-hidden="true" class="bx bx-envelope text-lg text-neutral-400" />{{ auth.user?.email }}
        </div>
        <p class="mt-1.5 text-xs text-neutral-400">L’adresse e-mail sert à vous connecter et ne peut pas être modifiée.</p>
      </div>
      <AppAlert v-if="error">{{ error }}</AppAlert>
      <AppAlert v-else-if="saved" type="success">Profil enregistré.</AppAlert>
      <div class="flex justify-end gap-2">
        <AppButton variant="outline" :disabled="!dirty || saving" @click="reset">Annuler</AppButton>
        <AppButton type="submit" :loading="saving" :disabled="!dirty">Enregistrer</AppButton>
      </div>
    </form>
  </SectionCard>
</template>
