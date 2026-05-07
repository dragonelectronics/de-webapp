const inferMultipartContentType = (rawBody: string): string | null => {
  const firstLine = rawBody.split('\r\n', 1)[0] || ''
  if (!firstLine.startsWith('--') || firstLine.length < 4) return null
  const boundary = firstLine.slice(2)
  if (!boundary) return null
  return `multipart/form-data; boundary=${boundary}`
}

const readIncomingBody = async (event: any): Promise<string> => {
  const req = event?.node?.req
  if (!req) return ''
  const chunks: Buffer[] = []
  return await new Promise((resolve, reject) => {
    req.on('data', (chunk: Buffer | string) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
    })
    req.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf8'))
    })
    req.on('error', reject)
  })
}

const forwardWithTimeout = async (url: string, appToken: string, body: string, requestContentType: string, timeoutMs = 45000) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'X-App-Token': appToken,
        'Content-Type': requestContentType
      },
      body,
      signal: controller.signal
    })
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

  const rawBody = await readIncomingBody(event)
  if (!rawBody) {
    throw createError({ statusCode: 400, message: 'Empty request body.' })
  }
  const resolvedContentType = incomingContentType || inferMultipartContentType(rawBody) || ''
  if (!resolvedContentType.includes('multipart/form-data') && !resolvedContentType.includes('application/x-www-form-urlencoded')) {
    throw createError({
      statusCode: 400,
      message: `Expected form request body. (incoming content-type: ${incomingContentType || 'none'})`
    })
  }

  try {
    const response = await forwardWithTimeout(wordpressSubmitUrl, appToken, rawBody, resolvedContentType)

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
