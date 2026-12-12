import { api } from '@/core/http/client'
import { ApiError } from '@/core/http/errors'
import type { Organization } from '@/shared/types/organization'
import type { Subscription } from '@/shared/types/subscription'

export interface OrganizationInfoInput {
  name: string
  email?: string
  phone?: string
  address?: string
}

export const organizationApi = {
  // Réservé au propriétaire (OWNER) de l'organisation
  updateInfo: (id: string, input: OrganizationInfoInput) => api.patch<Organization>(`/organizations/${id}/info`, input),
  updateLogo: (id: string, logoUrl: string) => api.patch<Organization>(`/organizations/${id}/logo`, { logoUrl }),

  /** Abonnement en cours, ou null s'il n'y en a pas */
  async activeSubscription(id: string): Promise<Subscription | null> {
    try {
      return await api.get<Subscription>(`/subscriptions/active/${id}`)
    } catch (e) {
      if (e instanceof ApiError && e.code === 'NOT_FOUND') return null
      throw e
    }
  },
}
