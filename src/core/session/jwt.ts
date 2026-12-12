/** Lit l'expiration (en secondes) d'un JWT sans vérifier sa signature */
export function readTokenExpiry(token: string): number | null {
  const part = token.split('.')[1]
  if (!part) return null
  try {
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'))
    const payload = JSON.parse(json) as { exp?: unknown }
    return typeof payload.exp === 'number' ? payload.exp : null
  } catch {
    return null
  }
}

/** Vrai si le jeton expire dans moins de `marginSeconds` */
export function isTokenExpiring(token: string, marginSeconds = 30): boolean {
  const exp = readTokenExpiry(token)
  if (exp === null) return true
  return Date.now() / 1000 >= exp - marginSeconds
}
