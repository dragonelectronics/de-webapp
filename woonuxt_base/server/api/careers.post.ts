type MultipartPart = {
  name?: string
  filename?: string
  type?: string
  data?: Buffer
}

const toUtf8 = (part: MultipartPart): string => (part.data || Buffer.from('')).toString('utf8')
const toArrayBuffer = (part: MultipartPart): ArrayBuffer => {
  const bytes = part.data ? Uint8Array.from(part.data) : new Uint8Array()
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
}

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Connection', 'close')

  if (getMethod(event) !== 'POST') {
    throw createError({ statusCode: 405, message: 'Method not allowed' })
  }

  const runtimeConfig = useRuntimeConfig(event)
  const wordpressBaseUrl = (process.env.WORDPRESS_BACKEND_URL || runtimeConfig.public.WORDPRESS_URL || '').trim()
  const wordpressSubmitUrl = `${wordpressBaseUrl.replace(/\/$/, '')}/wp-json/custom/v1/submit-form`
  const appToken = String(runtimeConfig.WP_APP_TOKEN || process.env.WP_APP_TOKEN || '').trim()

  if (!wordpressBaseUrl) {
    throw createError({ statusCode: 500, message: 'WordPress URL is not configured.' })
  }
  if (!appToken) {
    throw createError({ statusCode: 500, message: 'App token is not configured.' })
  }

  const parts = (await readMultipartFormData(event)) as MultipartPart[] | undefined
  if (!parts?.length) {
    throw createError({ statusCode: 400, message: 'Expected multipart/form-data request body.' })
  }

  const outbound = new FormData()
  const fields = new Map<string, string[]>()

  for (const part of parts) {
    if (!part.name) continue
    if (part.filename) {
      const blob = new Blob([toArrayBuffer(part)], { type: part.type || 'application/octet-stream' })
      outbound.append('file', blob, part.filename)
      continue
    }
    const value = toUtf8(part)
    const existing = fields.get(part.name) || []
    existing.push(value)
    fields.set(part.name, existing)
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
    const response = await $fetch.raw(wordpressSubmitUrl, {
      method: 'POST',
      headers: {
        'X-App-Token': appToken
      },
      body: outbound
    })

    setResponseStatus(event, response.status, response.statusText)
    return response._data
  } catch (error: any) {
    const statusCode = error?.response?.status || error?.statusCode || 502
    const wpMessage = error?.response?._data?.message || error?.data?.message || error?.message
    throw createError({
      statusCode,
      message: wpMessage || 'Failed to submit career application to WordPress.'
    })
  }
})
