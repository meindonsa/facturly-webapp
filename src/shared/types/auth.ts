export type UserRole = 'ADMIN' | 'OWNER' | 'COLLABORATOR'
export type MfaMethod = 'EMAIL' | 'AUTHENTICATOR'

/** Utilisateur renvoyé par login, refresh et mfa/verify */
export interface SessionUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  organizationId: string | null
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface AuthResponse extends AuthTokens {
  user: SessionUser
}

/** Réponse de POST /auth/login quand la MFA globale est active */
export interface MfaChallenge {
  mfaRequired: true
  challengeId: string
  method: MfaMethod
  emailHint?: string
  expiresAt: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  password: string
  firstName: string
  lastName: string
  organization: {
    name: string
    email?: string
    phone?: string
    address?: string
  }
}

/** Réponse de GET /me */
export interface Me {
  id: string
  email: string
  firstName: string
  lastName: string
  fullName: string
  role: UserRole
  organization: { id: string; name: string } | null
  createdAt: string
}
