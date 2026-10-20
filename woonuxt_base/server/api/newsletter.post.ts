import { getWordPressBackendUrl } from '../utils/wordpress-backend-url'
import { resolvePublicSiteUrl } from '../utils/resolve-site-url'
import { sendNewsletterWelcomeEmail } from '../utils/send-newsletter-welcome'

interface NewsletterBody {
  email?: string
  consent?: boolean
  source?: string
  /** Honeypot — must stay empty */
  website?: string
}

interface WpNewsletterResponse {
  ok: boolean
  status: string
  message: string
  unsub_token?: string
}

export default defineEventHandler(async (event) => {
  if (event.method !== 'POST') {
    throw createError({ statusCode: 405, statusMessage: 'Method not allowed' })
  }

  const body = await readBody<NewsletterBody>(event)

  // Bot honeypot
  if (body.website?.trim()) {
    return { ok: true, status: 'subscribed', message: 'Thanks for subscribing.' }
  }

  const email = body.email?.trim().toLowerCase() || ''
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

  if (!email || !emailRegex.test(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Please enter a valid email address.' })
  }

  if (!body.consent) {
    throw createError({ statusCode: 400, statusMessage: 'Please confirm you want to receive our newsletter.' })
  }

  const runtimeConfig = useRuntimeConfig()
  const wordpressBase = getWordPressBackendUrl()

  const token = (runtimeConfig.WP_APP_TOKEN || process.env.WP_APP_TOKEN || '').trim()
  const source = (body.source?.trim() || 'website-footer').slice(0, 64)

  try {
    const response = await $fetch<WpNewsletterResponse>(
      `${wordpressBase}/wp-json/dragon-electronics/v1/newsletter`,
      {
        method: 'POST',
        body: { email, consent: true, source },
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'X-App-Token': token } : {}),
        },
      },
    )

    const status = response.status || 'subscribed'
    const shouldSendWelcome =
      (status === 'subscribed' || status === 'resubscribed') && !!response.unsub_token

    if (shouldSendWelcome && response.unsub_token) {
      const siteUrl = resolvePublicSiteUrl(event)
      const unsubscribeUrl = `${siteUrl}/newsletter/unsubscribe?token=${encodeURIComponent(response.unsub_token)}`
      try {
        await sendNewsletterWelcomeEmail(email, unsubscribeUrl)
      } catch (mailError: any) {
        console.error('Newsletter welcome email failed:', mailError?.message || mailError)
      }
    }

    return {
      ok: true,
      status,
      message: response.message || 'Thanks for subscribing.',
    }
  } catch (error: any) {
    const statusCode = error?.statusCode || error?.response?.status || 502
    const message =
      error?.data?.message
      || error?.data?.statusMessage
      || error?.statusMessage
      || 'Could not complete signup. Please try again.'

    if (statusCode === 403) {
      throw createError({ statusCode: 502, statusMessage: 'Newsletter service is not configured.' })
    }

    throw createError({
      statusCode: statusCode >= 400 && statusCode < 600 ? statusCode : 502,
      statusMessage: typeof message === 'string' ? message : 'Could not complete signup. Please try again.',
    })
  }
})
