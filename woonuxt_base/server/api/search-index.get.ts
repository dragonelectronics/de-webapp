import { GQL_CACHE_BASE, getAppHost, getGqlHost } from '../utils/wp-graphql'

/**
 * Lightweight catalog for client-side keyword search (title, SKU, model).
 * Built once on the server and shared by every visitor; refreshed every 12h
 * or immediately when WordPress calls /api/cache/invalidate.
 */
const SEARCH_INDEX_QUERY = `
  query SearchIndex($after: String, $first: Int = 100) {
    products(
      first: $first
      after: $after
      where: { visibility: VISIBLE, status: "publish", orderby: { field: DATE, order: DESC } }
    ) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id
        databaseId
        name
        slug
        image { sourceUrl altText }
        ... on Product {
          productCategories { nodes { slug parent { node { slug } } } }
          metaData(keysIn: ["product_model"]) { key value }
        }
        ... on SimpleProduct { sku rawPrice: price(format: RAW) }
        ... on VariableProduct { rawPrice: price(format: RAW) }
      }
    }
  }
`

const MAX_PAGES = 100

async function fetchSearchIndexPage(after: string | null) {
  const response = await fetch(getGqlHost(), {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: getAppHost() },
    body: JSON.stringify({ query: SEARCH_INDEX_QUERY, variables: { after, first: 100 } }),
  })

  if (!response.ok) {
    throw new Error(`Search index GraphQL request failed with status ${response.status}`)
  }

  const payload = await response.json()
  if (payload.errors?.length && !payload.data) {
    throw new Error(payload.errors.map((e: { message: string }) => e.message).join('; '))
  }

  return payload.data
}

const buildSearchIndex = defineCachedFunction(
  async () => {
    const index: unknown[] = []
    let after: string | null = null
    let pages = 0

    do {
      const data = await fetchSearchIndexPage(after)
      index.push(...(data?.products?.nodes || []))
      after = data?.products?.pageInfo?.hasNextPage ? data.products.pageInfo.endCursor : null
      pages++
    } while (after && pages < MAX_PAGES)

    return index
  },
  { base: GQL_CACHE_BASE, name: 'search-index', maxAge: 60 * 60 * 12, swr: true },
)

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'cache-control', 'public, max-age=300')

  try {
    return await buildSearchIndex()
  } catch (error) {
    console.error('[search-index] Failed to build index:', error)
    throw createError({ statusCode: 502, statusMessage: 'Search index unavailable' })
  }
})
