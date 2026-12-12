export type InvoiceStatus = 'DRAFT' | 'PAID' | 'CANCELLED'

export interface InvoiceItem {
  id: string
  invoiceId: string
  description: string
  quantity: number
  /** Montants entiers en FCFA */
  unitPrice: number
  totalPrice: number
  createdAt: string
}

export interface Invoice {
  id: string
  organizationId: string
  number: string
  status: InvoiceStatus
  clientName: string
  clientEmail: string | null
  clientPhone: string | null
  clientAddress: string | null
  /** Nombre total d'articles (somme des quantités) */
  totalProduct: number
  totalProductAmount: number
  deliveryAmount: number
  totalAmount: number
  issueDate: string
  paidAt: string | null
  items: InvoiceItem[]
  createdAt: string
  updatedAt: string
}

export interface InvoiceItemInput {
  id?: string
  description: string
  quantity: number
  unitPrice: number
}

export interface InvoiceInput {
  clientName: string
  clientEmail?: string
  clientPhone?: string
  clientAddress?: string
  deliveryAmount: number
  items: InvoiceItemInput[]
}

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  DRAFT: 'Brouillon',
  PAID: 'Payée',
  CANCELLED: 'Annulée',
}
