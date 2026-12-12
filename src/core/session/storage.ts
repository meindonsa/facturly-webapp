import { SecurityStorage } from '@meindonsa/security-storage'
import type { AuthTokens, SessionUser } from '@/shared/types/auth'

// Les jetons ne sont jamais écrits en clair dans localStorage (convention transverse)
const storage = new SecurityStorage()

const KEYS = {
  ACCESS: 'fct_access_token',
  REFRESH: 'fct_refresh_token',
  USER: 'fct_user',
} as const

export function getTokens(): AuthTokens | null {
  const accessToken = storage.getItem(KEYS.ACCESS) as string | null
  const refreshToken = storage.getItem(KEYS.REFRESH) as string | null
  return accessToken && refreshToken ? { accessToken, refreshToken } : null
}

export function saveTokens(tokens: AuthTokens): void {
  storage.setItem(KEYS.ACCESS, tokens.accessToken)
  storage.setItem(KEYS.REFRESH, tokens.refreshToken)
}

export function getStoredUser(): SessionUser | null {
  return (storage.getItem(KEYS.USER) as SessionUser | null) ?? null
}

export function saveUser(user: SessionUser): void {
  storage.setItem(KEYS.USER, user)
}

export function clearSession(): void {
  storage.removeItem(KEYS.ACCESS)
  storage.removeItem(KEYS.REFRESH)
  storage.removeItem(KEYS.USER)
}
