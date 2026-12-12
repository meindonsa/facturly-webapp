import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api } from '@/core/http/client'
import type { Organization } from '@/shared/types/organization'

// Organisation de l'utilisateur connecté (un membre n'en a jamais qu'une)
export const useOrganizationStore = defineStore('organization', () => {
  const organization = ref<Organization | null>(null)
  const loading = ref(false)

  const isActive = computed(() => organization.value?.status === 'ACTIVE')

  async function load(organizationId: string): Promise<void> {
    loading.value = true
    try {
      organization.value = await api.get<Organization>(`/organizations/${organizationId}`)
    } finally {
      loading.value = false
    }
  }

  function set(value: Organization): void {
    organization.value = value
  }

  function reset(): void {
    organization.value = null
  }

  return { organization, loading, isActive, load, set, reset }
})
