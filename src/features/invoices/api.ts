import { api } from '@/core/http/client'
import type { Paginated } from '@/shared/types/api'
import type { Invoice, InvoiceInput, InvoiceStatus } from '@/shared/types/invoice'

export interface InvoiceListQuery {
  page: number
  limit: number
  status?: InvoiceStatus
  search?: string
}

export const invoicesApi = {
  list(query: InvoiceListQuery) {
    return api.get<Paginated<Invoice>>('/invoices', { params: query })
  },
  get(id: string) {
    return api.get<Invoice>(`/invoices/${id}`)
  },
  create(organizationId: string, input: InvoiceInput) {
    return api.post<Invoice>('/invoices', { organizationId, ...input })
  },
  update(id: string, input: InvoiceInput & { deleteItemIds: string[] }) {
    return api.patch<Invoice>(`/invoices/${id}`, input)
  },
  markPaid(id: string) {
    return api.patch<Invoice>(`/invoices/paid/${id}`, {})
  },
  cancel(id: string) {
    return api.patch<Invoice>(`/invoices/cancel/${id}`, {})
  },
  remove(id: string) {
    return api.delete<unknown>(`/invoices/delete/${id}`)
  },
}
