/**
 * Shared Better Auth URL / origin configuration.
 * Keeps server trustedOrigins in sync with the client base URL.
 */

function parseOrigin(url: string): string | null {
  try {
    return new URL(url).origin
  } catch {
    return null
  }
}

export function getAuthBaseUrl(): string {
  const explicit = process.env.BETTER_AUTH_URL?.trim()
  if (explicit) return explicit

  const publicUrl = process.env.NEXT_PUBLIC_APP_URL?.trim()
  if (publicUrl) return publicUrl

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`
  }
  return 'http://localhost:3000'
}

/** Client-side auth base URL — omit to use the current browser origin. */
export function getClientAuthBaseUrl(): string | undefined {
  const url = process.env.NEXT_PUBLIC_APP_URL?.trim()
  return url || undefined
}

export function getTrustedOrigins(): string[] {
  const origins = new Set<string>()

  const baseOrigin = parseOrigin(getAuthBaseUrl())
  if (baseOrigin) origins.add(baseOrigin)

  const publicOrigin = process.env.NEXT_PUBLIC_APP_URL?.trim()
  if (publicOrigin) {
    const o = parseOrigin(publicOrigin)
    if (o) origins.add(o)
  }

  const envList = process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(',') ?? []
  for (const entry of envList) {
    const trimmed = entry.trim()
    if (!trimmed) continue
    const o = trimmed.includes('://') ? parseOrigin(trimmed) ?? trimmed : trimmed
    origins.add(o)
  }

  if (process.env.VERCEL_URL) {
    origins.add(`https://${process.env.VERCEL_URL}`)
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    origins.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  }

  // Local dev: localhost vs 127.0.0.1 mismatch is a common INVALID_ORIGIN cause.
  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:3000')
    origins.add('http://127.0.0.1:3000')
    origins.add('http://localhost:*')
    origins.add('http://127.0.0.1:*')
  }

  return [...origins]
}
