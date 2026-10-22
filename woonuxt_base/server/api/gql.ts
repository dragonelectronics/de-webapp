import type { H3Event } from 'h3'
import { GQL_CACHE_BASE, getAppHost, getGqlHost, getInternalGqlHost } from '../utils/wp-graphql'

/**
 * Same-origin GraphQL endpoint for the browser (`clientHost` in nuxt.config).
 * Removes CORS preflights and lets catalog reads be served from cache instead of WordPress.
 */

// Responses must be identical for every visitor. Never list cart, checkout,
// account, or live stock (getStockStatus) operations here.
const PUBLIC_OPERATIONS = new Set([
  'getProducts',
  'getProductsLite',
  'getProduct',
  'getProductBrands',
  'getAllTerms',
  'getProductCategories',
  'getProductCategory',
  'getMediaItem',
  'getCompareProducts',
  'getProductsForSearch',
])

const FORWARDED_REQUEST_HEADERS = [
  'authorization',
  'cookie',
  'user-agent',
  'woocommerce-session',
  'x-wpgraphql-login-token',
  'x-wpgraphql-login-refresh-token',
]

const FORWARDED_RESPONSE_HEADERS = [
  'content-type',
  'woocommerce-session',
  'x-wpgraphql-login-token',
  'x-wpgraphql-login-refresh-token',
]

const fetchPublicQuery = defineCachedFunction(
  async (search: string) => {
    const response = await fetch(`${getGqlHost()}?${search}`, {
      headers: { accept: 'application/json', origin: getAppHost() },
    })
    if (!response.ok) {
      throw createError({ statusCode: 502, statusMessage: `WordPress GraphQL responded ${response.status}` })
    }

    const payload = await response.json()
    if (!payload?.data) {
      throw createError({ statusCode: 502, statusMessage: 'WordPress GraphQL returned no data' })
    }
    return payload
  },
  { base: GQL_CACHE_BASE, name: 'public-query', maxAge: 300, swr: true },
)

async function forwardToWordPress(event: H3Event, search: string) {
  const headers: Record<string, string> = {
    accept: 'application/json',
    'content-type': 'application/json',
    origin: getAppHost(),
  }
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = getRequestHeader(event, name)
    if (value) headers[name] = value
  }
  // www is behind Cloudflare and Traefik overwrites X-Forwarded-For with the edge IP.
  const clientIp = getRequestHeader(event, 'cf-connecting-ip') || getRequestIP(event, { xForwardedFor: true })
  if (clientIp) {
    headers['x-forwarded-for'] = clientIp
    headers['x-real-ip'] = clientIp
  }

  const response = await fetch(`${getInternalGqlHost()}${search ? `?${search}` : ''}`, {
    method: event.method,
    headers,
    body: event.method === 'POST' ? await readRawBody(event) : undefined,
  })

  setResponseStatus(event, response.status)
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = response.headers.get(name)
    if (value) setResponseHeader(event, name, value)
  }
  const cookies = response.headers.getSetCookie()
  if (cookies.length) appendResponseHeader(event, 'set-cookie', cookies)
  setResponseHeader(event, 'cache-control', 'no-store')

  return response.text()
}

export default defineEventHandler(async (event) => {
  if (event.method !== 'GET' && event.method !== 'POST') {
    throw createError({ statusCode: 405, statusMessage: 'Method Not Allowed' })
  }

  const search = getRequestURL(event).search.slice(1)
  const operationName = getQuery(event).operationName

  if (event.method === 'GET' && typeof operationName === 'string' && PUBLIC_OPERATIONS.has(operationName)) {
    setResponseHeader(event, 'cache-control', 'public, max-age=60')
    return fetchPublicQuery(search)
  }

  return forwardToWordPress(event, search)
})
