import { api } from '@/core/http/client'
import type { Paginated } from '@/shared/types/api'
import type { Invoice } from '@/shared/types/invoice'

/** Réponse de GET /stats/organization */
export interface OrganizationStats {
  year: number
  currentYear: number
  currentMonth: number
  years: number[]
  months: number[]
  previousYearMonths: number[]
  total: number
  previousTotal: number
  invoices: Record<'draft' | 'paid' | 'cancelled', { count: number; total: number }>
  month: { created: number; paidCount: number; paidTotal: number; previousPaidTotal: number }
}

const tz = Intl.DateTimeFormat().resolvedOptions().timeZone

export const homeApi = {
  stats: (year?: number) => api.get<OrganizationStats>('/stats/organization', { params: { tz, year } }),
  recentInvoices: () => api.get<Paginated<Invoice>>('/invoices', { params: { page: 1, limit: 5 } }),
}
