/**
 * Client POST target for WordPress custom Form Handler plugin (multipart FormData).
 * Uses public WORDPRESS_URL only — no X-App-Token (WP Admin shared token should be empty so the plugin does not enforce it).
 */
export function useWpSubmitForm() {
  const config = useRuntimeConfig()
  const baseUrl = String(config.public?.WORDPRESS_URL ?? '').trim().replace(/\/$/, '')
  const submitUrl = `${baseUrl}/wp-json/custom/v1/submit-form`
  return { submitUrl }
}
