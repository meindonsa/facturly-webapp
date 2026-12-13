import type { UserRole } from './auth'

export type UserStatus = 'ACTIVE' | 'BLOCKED' | 'DELETED'

/** Membre d'une organisation, renvoyé par GET /users */
export interface Member {
  id: string
  email: string
  firstName: string
  lastName: string
  fullName: string
  role: UserRole
  organization: { id: string; name: string } | null
  isActive: boolean
  status: UserStatus
  createdAt: string
  updatedAt: string
}

export interface InviteInput {
  email: string
  firstName: string
  lastName: string
}
