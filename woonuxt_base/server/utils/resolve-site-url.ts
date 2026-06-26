import type { H3Event } from 'h3'
import { getRequestURL } from 'h3'
import { CANONICAL_SITE_URL } from '~/config/canonical-site-url'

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
  return String(config.public.FRONT_END_URL || CANONICAL_SITE_URL).replace(/\/$/, '')
}
