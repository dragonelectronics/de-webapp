import type { H3Event } from 'h3'
import { getRequestURL } from 'h3'

/**
 * Public site origin for sitemap/robots/canonicals.
 * Prefer runtime APP_HOST (Dokploy env), else the incoming request host (live vs staging).
 */
export function resolvePublicSiteUrl(event: H3Event): string {
  const fromEnv = process.env.APP_HOST?.trim().replace(/\/$/, '')
  if (fromEnv) return fromEnv

  const { origin } = getRequestURL(event, { xForwardedHost: true, xForwardedProto: true })
  if (origin) return origin

  const config = useRuntimeConfig()
  return String(config.public.FRONT_END_URL || 'https://dragonelectronics.mu').replace(/\/$/, '')
}
