const getIncomingContentType = (event: any): string => {
  const direct = String(event?.node?.req?.headers?.['content-type'] || '').trim()
  if (direct) return direct
  const rawHeaders = (event?.node?.req?.rawHeaders || []) as string[]
  const idx = rawHeaders.findIndex(h => String(h).toLowerCase() === 'content-type')
  if (idx >= 0 && rawHeaders[idx + 1]) return String(rawHeaders[idx + 1]).trim()
  return ''
}

const forwardWithTimeout = async (url: string, appToken: string, event: any, timeoutMs = 180000) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const contentType = getIncomingContentType(event)
    if (!contentType) {
      throw createError({
        statusCode: 400,
        message: 'Missing Content-Type header on incoming request.'
      })
    }
    const contentLength = String(event?.node?.req?.headers?.['content-length'] || '').trim()
    const headers: Record<string, string> = {
      'X-App-Token': appToken,
      'Content-Type': contentType
    }
    if (contentLength) headers['Content-Length'] = contentLength

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: event.node.req as any,
      signal: controller.signal,
      duplex: 'half' as any
    } as any)
    const responseContentType = response.headers.get('content-type') || ''
    let data: any = null
    if (responseContentType.includes('application/json')) {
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

  try {
    const response = await forwardWithTimeout(wordpressSubmitUrl, appToken, event)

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
