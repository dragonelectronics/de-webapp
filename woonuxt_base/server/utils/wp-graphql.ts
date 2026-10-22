import { CANONICAL_SITE_URL } from '~/config/canonical-site-url'

/** Storage mount for cached WordPress catalog data; cleared by /api/cache/invalidate. */
export const GQL_CACHE_BASE = 'gql-cache'

export function getGqlHost(): string {
  const runtimeConfig = useRuntimeConfig()
  return String(
    process.env.GQL_HOST
      || (runtimeConfig.public?.['graphql-client'] as { clients?: { default?: { host?: string } } })?.clients?.default?.host
      || 'https://be.dragonelectronics.mu/graphql',
  )
}

/**
 * Direct container-to-container GraphQL URL (e.g. http://de-migrate-wp/graphql).
 * Going through Traefik replaces the forwarded client IP with the Docker gateway,
 * so WooCommerce would record the server IP on every order.
 */
export function getInternalGqlHost(): string {
  return process.env.GQL_INTERNAL_HOST?.trim() || getGqlHost()
}

export function getAppHost(): string {
  const runtimeConfig = useRuntimeConfig()
  return (process.env.APP_HOST || runtimeConfig.public.FRONT_END_URL || CANONICAL_SITE_URL).replace(/\/$/, '')
}
