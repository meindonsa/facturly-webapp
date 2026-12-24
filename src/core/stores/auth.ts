import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api, type SessionEndReason } from '@/core/http/client'
import { ApiError } from '@/core/http/errors'
import { clearSession, getStoredUser, getTokens, saveTokens, saveUser } from '@/core/session/storage'
import type { AuthResponse, LoginPayload, MfaChallenge, RegisterPayload, SessionUser } from '@/shared/types/auth'

const END_MESSAGES: Record<SessionEndReason, string> = {
  expired: 'Votre session a expiré. Reconnectez-vous.',
  disabled: 'Votre compte est désactivé. Contactez le propriétaire de votre organisation.',
  'organization-deleted': 'Votre organisation a été supprimée.',
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<SessionUser | null>(getTokens() ? getStoredUser() : null)
  /** Message affiché sur l'écran de connexion après une fin de session forcée */
  const notice = ref<string | null>(null)

  const isLoggedIn = computed(() => !!user.value)
  const isOwner = computed(() => user.value?.role === 'OWNER')
  const fullName = computed(() => (user.value ? `${user.value.firstName} ${user.value.lastName}` : ''))
  const initials = computed(() =>
    user.value ? `${user.value.firstName[0] ?? ''}${user.value.lastName[0] ?? ''}`.toUpperCase() : '',
  )

  async function openSession(data: AuthResponse): Promise<void> {
    // La webapp est réservée aux membres d'une organisation : un ADMIN utilise le backoffice
    if (data.user.role === 'ADMIN' || !data.user.organizationId) {
      await api
        .post('/auth/logout', undefined, { headers: { Authorization: `Bearer ${data.accessToken}` } })
        .catch(() => {})
      throw new ApiError('ADMIN_NOT_ALLOWED', 'Ce compte est un compte administrateur : connectez-vous au backoffice.')
    }
    saveTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
    saveUser(data.user)
    user.value = data.user
    notice.value = null
  }

  /** Renvoie la vérification à faire si la MFA est active, sinon ouvre la session */
  async function login(payload: LoginPayload): Promise<MfaChallenge | null> {
    const res = await api.post<AuthResponse | MfaChallenge>('/auth/login', payload)
    if ('mfaRequired' in res) return res
    await openSession(res)
    return null
  }

  async function verifyMfa(challengeId: string, code: string): Promise<void> {
    await openSession(await api.post<AuthResponse>('/auth/mfa/verify', { challengeId, code }))
  }

  async function resendMfa(challengeId: string): Promise<string> {
    const res = await api.post<{ expiresAt: string }>('/auth/mfa/resend', { challengeId })
    return res.expiresAt
  }

  async function register(payload: RegisterPayload): Promise<void> {
    await api.post('/auth/register', payload)
  }

  async function confirmEmail(token: string): Promise<void> {
    await api.post('/auth/confirm-email', { token })
  }

  async function forgotPassword(email: string): Promise<void> {
    await api.post('/auth/forgot-password', { email })
  }

  async function resetPassword(token: string, password: string): Promise<void> {
    await api.post('/auth/reset-password', { token, password })
  }

  async function logout(): Promise<void> {
    try {
      if (getTokens()) await api.post('/auth/logout')
    } catch {
      // Session déjà invalide côté API : on ferme quand même la session locale
    } finally {
      clearSession()
      user.value = null
    }
  }

  /** Après une modification du profil (prénom, nom) */
  function updateUser(patch: Partial<Pick<SessionUser, 'firstName' | 'lastName'>>): void {
    if (!user.value) return
    user.value = { ...user.value, ...patch }
    saveUser(user.value)
  }

  /** Fin de session décidée par l'API (jeton révoqué, compte bloqué…) */
  function endSession(reason: SessionEndReason): void {
    clearSession()
    user.value = null
    notice.value = END_MESSAGES[reason]
  }

  return {
    user,
    notice,
    isLoggedIn,
    isOwner,
    fullName,
    initials,
    login,
    verifyMfa,
    resendMfa,
    register,
    confirmEmail,
    forgotPassword,
    resetPassword,
    logout,
    updateUser,
    endSession,
  }
})
