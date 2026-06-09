export function decodeJwtExp(token) {
  if (!token) return 0
  try {
    const payload = token.split('.')[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const { exp } = JSON.parse(json)
    return typeof exp === 'number' ? exp * 1000 : 0
  } catch {
    return 0
  }
}

export function isExpiringSoon(token, thresholdMs = 30_000) {
  const expMs = decodeJwtExp(token)
  if (!expMs) return false
  return Date.now() >= expMs - thresholdMs
}
