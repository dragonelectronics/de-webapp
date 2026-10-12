/**
 * Base URL for server-side WordPress REST calls (no trailing slash).
 * Prefers GQL_HOST origin so HTTPS works even when WORDPRESS_URL is still http://.
 */
export function getWordPressBackendUrl(): string {
  const runtimeConfig = useRuntimeConfig()

  const explicit = process.env.WORDPRESS_BACKEND_URL?.trim()
  if (explicit) {
    return explicit.replace(/\/$/, '')
  }

  const gqlHost = process.env.GQL_HOST?.trim()
  if (gqlHost) {
    try {
      const parsed = new URL(gqlHost)
      return `${parsed.protocol}//${parsed.host}`
    } catch {
      // fall through
    }
  }

  const fallback = (
    process.env.WORDPRESS_URL
    || runtimeConfig.public?.WORDPRESS_URL
    || 'http://localhost:8080'
  ).replace(/\/$/, '')

  return fallback
}
