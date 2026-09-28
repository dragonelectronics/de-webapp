/**
 * Nitro plugin: gzip/brotli for dynamically rendered responses.
 *
 * `compressPublicAssets` only covers build-time assets (/_nuxt, /public), so
 * SSR HTML would otherwise be served uncompressed by the node-server preset.
 *
 * This runs on `beforeResponse` rather than `render:response` on purpose.
 * `render:response` fires inside the SWR-cached handler, so the compressed
 * body would be stored in the cache; Nitro's cache key does not vary on
 * Accept-Encoding, so a brotli-encoded entry could later be served to a
 * client that only accepts gzip. Compressing here keeps the cache plain text
 * and encodes per request.
 */
import { promisify } from 'node:util'
import { gzip, brotliCompress, constants as zlibConstants } from 'node:zlib'

const gzipAsync = promisify(gzip)
const brotliAsync = promisify(brotliCompress)

/** Below this, framing overhead outweighs any saving. */
const MIN_BYTES = 1024

const COMPRESSIBLE = /^(?:text\/html|text\/plain|text\/xml|application\/xml|application\/json)/

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('beforeResponse', async (event, response) => {
    if (event.path?.startsWith('/_ipx/')) return
    if (event.node.res.headersSent) return
    if (event.node.res.getHeader('content-encoding')) return

    const status = event.node.res.statusCode
    if (status === 204 || status === 304) return

    const body = response.body
    if (typeof body !== 'string') return

    const contentType = String(
      event.node.res.getHeader('content-type')
      || (response as { headers?: Record<string, string> }).headers?.['content-type']
      || '',
    )
    if (!COMPRESSIBLE.test(contentType)) return

    const raw = Buffer.from(body, 'utf-8')
    if (raw.byteLength < MIN_BYTES) return

    const accepted = String(event.node.req.headers['accept-encoding'] || '')

    let encoded: Buffer
    let encoding: string

    if (/\bbr\b/.test(accepted)) {
      encoding = 'br'
      // Quality 4 keeps per-request CPU low while still beating gzip.
      encoded = await brotliAsync(raw, {
        params: {
          [zlibConstants.BROTLI_PARAM_QUALITY]: 4,
          [zlibConstants.BROTLI_PARAM_SIZE_HINT]: raw.byteLength,
        },
      })
    } else if (/\bgzip\b/.test(accepted)) {
      encoding = 'gzip'
      encoded = await gzipAsync(raw, { level: 6 })
    } else {
      return
    }

    const vary = String(event.node.res.getHeader('vary') || '')
    if (!/accept-encoding/i.test(vary)) {
      event.node.res.setHeader('Vary', vary ? `${vary}, Accept-Encoding` : 'Accept-Encoding')
    }
    event.node.res.setHeader('Content-Encoding', encoding)
    event.node.res.setHeader('Content-Length', encoded.byteLength)

    response.body = encoded
  })
})
