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
  /** Envoi du fichier : l'API vérifie le format (PNG, JPG, WebP) et la taille (2 Mo) puis le stocke dans R2 */
  uploadLogo(id: string, file: File) {
    const form = new FormData()
    form.append('file', file)
    return api.post<Organization>(`/organizations/${id}/logo`, form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60_000 })
  },
  removeLogo: (id: string) => api.delete<Organization>(`/organizations/${id}/logo`),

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
