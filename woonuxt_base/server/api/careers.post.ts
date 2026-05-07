const forwardWithTimeout = async (url: string, appToken: string, body: FormData, timeoutMs = 45000) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'X-App-Token': appToken },
      body,
      signal: controller.signal
    })
    const contentType = response.headers.get('content-type') || ''
    let data: any = null
    if (contentType.includes('application/json')) {
      data = await response.json().catch(() => null)
    } else {
      const text = await response.text().catch(() => '')
      data = text ? { message: text } : null
    }
    return { status: response.status, statusText: response.statusText, data }
  } finally {
    clearTimeout(timer)
  }
}
const isFileLike = (value: unknown): value is { name?: string } => {
  return !!value && typeof value === 'object' && 'arrayBuffer' in value
}

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Connection', 'close')

  if (getMethod(event) !== 'POST') {
    throw createError({ statusCode: 405, message: 'Method not allowed' })
  }

  const runtimeConfig = useRuntimeConfig(event)
  const incomingContentType = String(getHeader(event, 'content-type') || '')
  const wordpressBaseUrl = (process.env.WORDPRESS_BACKEND_URL || runtimeConfig.public.WORDPRESS_URL || '').trim()
  const wordpressSubmitUrl = `${wordpressBaseUrl.replace(/\/$/, '')}/wp-json/custom/v1/submit-form`
  const appToken = String(runtimeConfig.WP_APP_TOKEN || process.env.WP_APP_TOKEN || '').trim()

  if (!wordpressBaseUrl) {
    throw createError({ statusCode: 500, message: 'WordPress URL is not configured.' })
  }
  if (!appToken) {
    throw createError({ statusCode: 500, message: 'App token is not configured.' })
  }

  const outbound = new FormData()
  const fields = new Map<string, string[]>()
  let entries: Array<[string, any]> = []

  try {
    const formData = await readFormData(event)
    entries = Array.from(formData.entries())
  } catch (error: any) {
    throw createError({
      statusCode: 400,
      message: `${error?.message || 'Invalid multipart/form-data request body.'} (incoming content-type: ${incomingContentType || 'none'})`
    })
  }

  if (!entries.length) {
    throw createError({ statusCode: 400, message: 'Expected multipart/form-data request body.' })
  }

  for (const [key, value] of entries) {
    if (isFileLike(value)) {
      outbound.append('file', value as any, (value as any).name || 'upload.bin')
    } else {
      const existing = fields.get(key) || []
      existing.push(String(value))
      fields.set(key, existing)
    }
  }

  const incomingFormType = (fields.get('form_type')?.[0] || '').trim()
  if (incomingFormType && incomingFormType !== 'career') {
    throw createError({ statusCode: 400, message: 'Invalid form_type for careers request.' })
  }
  outbound.append('form_type', 'career')

  const honeypot = (fields.get('website')?.[0] || '').trim()
  if (honeypot) {
    throw createError({ statusCode: 400, message: 'Invalid submission.' })
  }
  outbound.append('website', '')

  for (const [key, values] of fields.entries()) {
    if (key === 'form_type' || key === 'website') continue
    for (const value of values) {
      outbound.append(key, value)
    }
  }

  try {
    const response = await forwardWithTimeout(wordpressSubmitUrl, appToken, outbound)

    setResponseStatus(event, response.status, response.statusText)
    if (response.status >= 400) {
      throw createError({
        statusCode: response.status,
        message: response.data?.message || 'Failed to submit career application to WordPress.'
      })
    }
    return response.data
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      throw createError({
        statusCode: 504,
        message: 'WordPress form handler timed out. Please try again.'
      })
    }
    const statusCode = error?.response?.status || error?.statusCode || 502
    const wpMessage = error?.response?._data?.message || error?.data?.message || error?.message
    throw createError({
      statusCode,
      message: wpMessage || 'Failed to submit career application to WordPress.'
    })
  }
})
