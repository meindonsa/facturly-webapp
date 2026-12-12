import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '@/core/http/client'

interface PublicSettings {
  maintenance: { webapp: boolean; mobile: boolean }
  mfa: { enabled: boolean }
}

// État de la plateforme : mode maintenance de la webapp (décision 20)
export const usePlatformStore = defineStore('platform', () => {
  const maintenance = ref(false)
  const checked = ref(false)

  async function check(): Promise<void> {
    try {
      const s = await api.get<PublicSettings>('/settings/public')
      maintenance.value = s.maintenance.webapp
    } catch {
      // API injoignable : on laisse les écrans afficher leur propre erreur
    } finally {
      checked.value = true
    }
  }

  function enterMaintenance(): void {
    maintenance.value = true
  }

  return { maintenance, checked, check, enterMaintenance }
})
