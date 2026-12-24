import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import type { ApiEnvelope } from '@/shared/types/api'
import type { AuthResponse } from '@/shared/types/auth'
import { clearSession, getTokens, saveTokens, saveUser } from '@/core/session/storage'
import { isTokenExpiring } from '@/core/session/jwt'
import { ApiError, toApiError } from './errors'

const baseURL = import.meta.env.VITE_PROXY_URL

// La webapp s'identifie pour que l'API puisse lui appliquer le mode maintenance
const CLIENT_HEADERS = { 'Content-Type': 'application/json', 'X-Client-App': 'webapp' }

const http = axios.create({ baseURL, timeout: 15_000, headers: CLIENT_HEADERS })
// Instance sans intercepteurs, réservée au rafraîchissement du jeton
const raw = axios.create({ baseURL, timeout: 15_000, headers: CLIENT_HEADERS })

export type SessionEndReason = 'expired' | 'disabled' | 'organization-deleted'

interface Handlers {
  onMaintenance: () => void
  onSessionEnded: (reason: SessionEndReason) => void
}
let handlers: Handlers = { onMaintenance: () => {}, onSessionEnded: () => {} }

export function setHttpHandlers(h: Handlers): void {
  handlers = h
}

// Un seul rafraîchissement à la fois, partagé par toutes les requêtes en attente
let refreshing: Promise<string | null> | null = null

export function refreshSession(): Promise<string | null> {
  if (refreshing) return refreshing
  const tokens = getTokens()
  if (!tokens) return Promise.resolve(null)

  refreshing = raw
    .post<ApiEnvelope<AuthResponse>>('/auth/refresh', { refreshToken: tokens.refreshToken })
    .then(({ data }) => {
      if (!data.data) return null
      saveTokens({ accessToken: data.data.accessToken, refreshToken: data.data.refreshToken })
      saveUser(data.data.user)
      return data.data.accessToken
    })
    .catch((err: unknown) => {
      const e = toApiError(err)
      if (e.code === 'MAINTENANCE') {
        handlers.onMaintenance()
        throw e
      }
      // Erreur réseau : on garde la session, la requête échouera simplement
      if (e.code === 'NETWORK_ERROR') throw e
      clearSession()
      handlers.onSessionEnded('expired')
      return null
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

const PUBLIC_PATHS = ['/auth/login', '/auth/register', '/auth/confirm-email', '/auth/mfa/', '/auth/forgot-password', '/auth/reset-password', '/settings/public']
const isPublic = (url = '') => PUBLIC_PATHS.some((p) => url.startsWith(p))

http.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  if (isPublic(config.url)) return config
  let tokens = getTokens()
  if (tokens && isTokenExpiring(tokens.accessToken)) {
    await refreshSession()
    tokens = getTokens()
  }
  if (tokens) config.headers.Authorization = `Bearer ${tokens.accessToken}`
  return config
})

http.interceptors.response.use(
  (res) => res,
  async (err: unknown) => {
    const error = toApiError(err)
    const config = (axios.isAxiosError(err) ? err.config : undefined) as
      | (InternalAxiosRequestConfig & { _retried?: boolean })
      | undefined

    if (error.code === 'MAINTENANCE') {
      handlers.onMaintenance()
    } else if (error.code === 'USER_DISABLED' || error.code === 'ORGANIZATION_DELETED') {
      clearSession()
      handlers.onSessionEnded(error.code === 'USER_DISABLED' ? 'disabled' : 'organization-deleted')
    } else if (error.status === 401 && config && !config._retried && !isPublic(config.url) && getTokens()) {
      config._retried = true
      const token = await refreshSession()
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
        return http(config)
      }
    }
    throw error
  },
)

function unwrap<T>(body: ApiEnvelope<T>): T {
  if (!body.success || body.data === undefined) {
    throw new ApiError(body.error?.code ?? 'UNKNOWN', body.error?.message ?? 'Réponse inattendue du serveur.')
  }
  return body.data
}

export const api = {
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return unwrap((await http.get<ApiEnvelope<T>>(url, config)).data)
  },
  async post<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return unwrap((await http.post<ApiEnvelope<T>>(url, body, config)).data)
  },
  async patch<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return unwrap((await http.patch<ApiEnvelope<T>>(url, body, config)).data)
  },
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return unwrap((await http.delete<ApiEnvelope<T>>(url, config)).data)
  },
}
