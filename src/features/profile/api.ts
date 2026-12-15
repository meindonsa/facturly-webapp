import { api } from '@/core/http/client'
import type { Me, MfaMethod } from '@/shared/types/auth'
import type { AuthenticatorSetup, MfaSettings, UserSession } from '@/shared/types/profile'

export const profileApi = {
  me: () => api.get<Me>('/me'),
  update: (input: { firstName: string; lastName: string }) => api.patch<Me>('/me', input),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.patch<{ message: string }>('/me/password', { currentPassword, newPassword }),

  sessions: () => api.get<UserSession[]>('/me/sessions'),
  revokeSession: (id: string) => api.delete(`/me/sessions/${id}`),
  revokeOtherSessions: () => api.delete<{ revoked: number }>('/me/sessions'),

  mfa: () => api.get<MfaSettings>('/me/mfa'),
  setMfaMethod: (method: MfaMethod | null) => api.patch<MfaSettings>('/me/mfa', { method }),
  // Le mot de passe est exigé pour remplacer une application déjà configurée (changer de téléphone)
  startAuthenticator: (password?: string) => api.post<AuthenticatorSetup>('/me/mfa/totp/setup', password ? { password } : {}),
  confirmAuthenticator: (code: string) => api.post<MfaSettings>('/me/mfa/totp/confirm', { code }),
  removeAuthenticator: (password: string) => api.post<MfaSettings>('/me/mfa/totp/remove', { password }),
}

/** « Chrome sur Windows » à partir du user-agent enregistré à la connexion */
export function describeDevice(ua: string | null): { label: string; icon: string } {
  if (!ua) return { label: 'Appareil inconnu', icon: 'bx-devices' }
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\/|Opera/.test(ua)
      ? 'Opera'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Chrome\//.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : /okhttp|Expo|Dart/i.test(ua)
              ? 'Application mobile'
              : 'Navigateur'
  const os = /Android/.test(ua)
    ? 'Android'
    : /iPhone|iPad|iOS/.test(ua)
      ? 'iOS'
      : /Windows/.test(ua)
        ? 'Windows'
        : /Mac OS X|Macintosh/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : null
  const mobile = /Android|iPhone|Mobile/.test(ua)
  return { label: os ? `${browser} sur ${os}` : browser, icon: mobile ? 'bx-mobile' : 'bx-desktop' }
}
