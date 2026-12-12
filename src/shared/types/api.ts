/** Enveloppe de toutes les réponses de facturly-api */
export interface ApiEnvelope<T> {
  success: boolean
  data?: T
  error?: { code: string; message: string }
  timestamp: string
}

/** Pagination renvoyée par les listes de l'API */
export interface Paginated<T> {
  data: T[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
}
