/**
 * Client POST target for WordPress custom Form Handler plugin (multipart FormData).
 * Uses public WORDPRESS_URL; optional X-App-Token when WP_FORM_TOKEN / NUXT_PUBLIC_WP_FORM_TOKEN is set.
 */
export function useWpSubmitForm() {
  const config = useRuntimeConfig()
  const baseUrl = String(config.public?.WORDPRESS_URL ?? '').trim().replace(/\/$/, '')
  const submitUrl = `${baseUrl}/wp-json/custom/v1/submit-form`
  const token = String(config.public?.WP_FORM_TOKEN ?? '').trim()

  const wpSubmitFetchInit = (): { headers?: Record<string, string> } =>
    token ? { headers: { 'X-App-Token': token } } : {}

  return { submitUrl, wpSubmitFetchInit }
}
