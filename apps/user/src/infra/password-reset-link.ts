const DEFAULT_PASSWORD_RESET_URL = 'http://localhost:3000/reset-password'

export function buildPasswordResetLink(token: string): string {
  const baseUrl = process.env.PASSWORD_RESET_URL ?? DEFAULT_PASSWORD_RESET_URL
  const separator = baseUrl.includes('?') ? '&' : '?'

  return `${baseUrl}${separator}token=${encodeURIComponent(token)}`
}
