import { timingSafeEqual } from 'node:crypto'
import { GQL_CACHE_BASE } from '../../utils/wp-graphql'

/**
 * Called by the WordPress "WooNuxt Cache Invalidation" plugin when a product,
 * category, or brand changes. Clears cached catalog queries and the search index.
 */
function isValidSecret(provided: unknown, expected: string): boolean {
  if (!expected || typeof provided !== 'string') return false
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export default defineEventHandler(async (event) => {
  const body = await readBody<{ secret?: string; type?: string; slug?: string }>(event)
  if (!isValidSecret(body?.secret, process.env.CACHE_SECRET?.trim() || '')) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid secret' })
  }

  await useStorage(GQL_CACHE_BASE).clear()
  console.info(`[cache] Cleared catalog cache (${body.type || 'unknown'}${body.slug ? `: ${body.slug}` : ''})`)

  return { ok: true }
})
