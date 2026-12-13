import type { MfaMethod } from './auth'

/** Réponse de GET /me/sessions */
export interface UserSession {
  id: string
  userAgent: string | null
  ipAddress: string | null
  createdAt: string
  expiresAt: string
  current: boolean
}

/** Réponse de GET /me/mfa */
export interface MfaSettings {
  platform: { enabled: boolean; methods: Record<MfaMethod, boolean>; defaultMethod: MfaMethod }
  method: MfaMethod | null
  effectiveMethod: MfaMethod
  authenticator: { configured: boolean; confirmedAt: string | null }
}

/** Réponse de POST /me/mfa/totp/setup */
export interface AuthenticatorSetup {
  secret: string
  otpauthUrl: string
  qrCode: string
}
