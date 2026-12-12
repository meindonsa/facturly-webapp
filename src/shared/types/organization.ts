export type OrganizationStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'INACTIVE' | 'DELETED'

export interface Organization {
  id: string
  name: string
  status: OrganizationStatus
  email: string | null
  phone: string | null
  address: string | null
  logoUrl: string | null
  createdAt: string
  updatedAt: string
}
