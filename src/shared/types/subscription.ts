/** Réponse de GET /subscriptions/active/:organizationId */
export interface Subscription {
  id: string
  organization: { id: string; name: string }
  user: { id: string; fullName: string }
  amount: number
  currency: string
  paidAt: string
  expiresAt: string
  isActive: boolean
  createdAt: string
}
