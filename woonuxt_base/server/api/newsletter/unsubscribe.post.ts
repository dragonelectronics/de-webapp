import { getWordPressBackendUrl } from '../../utils/wordpress-backend-url'

interface UnsubscribeBody {
  token?: string
}

export default defineEventHandler(async (event) => {
  if (event.method !== 'POST') {
    throw createError({ statusCode: 405, statusMessage: 'Method not allowed' })
  }

  const body = await readBody<UnsubscribeBody>(event)
  const token = body.token?.trim() || ''

  if (!token || token.length > 64) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid unsubscribe link.' })
  }

  const wordpressBase = getWordPressBackendUrl()

  try {
    const response = await $fetch<{ ok: boolean; status: string; message: string }>(
      `${wordpressBase}/wp-json/dragon-electronics/v1/newsletter/unsubscribe`,
      {
        method: 'POST',
        body: { token },
        headers: { 'Content-Type': 'application/json' },
      },
    )

    return {
      ok: true,
      status: response.status || 'unsubscribed',
      message: response.message || 'You have been unsubscribed.',
    }
  } catch (error: any) {
    const statusCode = error?.statusCode || error?.response?.status || 502
    const message =
      error?.data?.message
      || error?.data?.statusMessage
      || error?.statusMessage
      || 'Could not unsubscribe. Please try again.'

    throw createError({
      statusCode: statusCode >= 400 && statusCode < 600 ? statusCode : 502,
      statusMessage: typeof message === 'string' ? message : 'Could not unsubscribe. Please try again.',
    })
  }
})
