import { isAxiosError } from 'axios'

/** Erreur normalisée : on branche sur `code`, on affiche `message` */
export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number | null = null,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

interface ErrorBody {
  error?: { code?: string; message?: string; issues?: Array<{ message?: string }> }
}

/** Convertit n'importe quelle erreur (axios, réseau, validation) en ApiError */
export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err
  if (isAxiosError(err)) {
    if (!err.response) {
      return new ApiError('NETWORK_ERROR', 'Impossible de joindre le serveur. Vérifiez votre connexion.')
    }
    const { status } = err.response
    const body = err.response.data as ErrorBody | undefined
    // Erreur de validation Zod renvoyée par @hono/zod-validator
    const issue = body?.error?.issues?.[0]?.message
    if (issue) return new ApiError('VALIDATION_ERROR', issue, status)
    if (status === 429) {
      return new ApiError('RATE_LIMITED', 'Trop de tentatives. Patientez une minute avant de réessayer.', status)
    }
    return new ApiError(
      body?.error?.code ?? `HTTP_${status}`,
      body?.error?.message ?? 'Une erreur est survenue. Réessayez.',
      status,
    )
  }
  return new ApiError('UNKNOWN', err instanceof Error ? err.message : 'Une erreur est survenue.')
}
