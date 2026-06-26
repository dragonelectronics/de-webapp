import { buildProductPath } from '~/utils/build-product-path'
import { CANONICAL_SITE_URL } from '~/config/canonical-site-url'

const FEED_QUERY = `
  query MerchantFeed($after: String, $first: Int = 100) {
    products(
      first: $first
      after: $after
      where: {
        visibility: VISIBLE
        minPrice: 0
        orderby: { field: DATE, order: DESC }
        status: "publish"
      }
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        databaseId
        name
        slug
        ... on SimpleProduct {
          sku
          rawRegularPrice: regularPrice(format: RAW)
          rawSalePrice: salePrice(format: RAW)
          onSale
          stockStatus
          shortDescription(format: RAW)
          description(format: RAW)
          image { sourceUrl }
        }
        ... on VariableProduct {
          sku
          rawRegularPrice: regularPrice(format: RAW)
          rawSalePrice: salePrice(format: RAW)
          onSale
          stockStatus
          shortDescription(format: RAW)
          description(format: RAW)
          image { sourceUrl }
        }
        ... on ExternalProduct {
          sku
          rawRegularPrice: regularPrice(format: RAW)
          rawSalePrice: salePrice(format: RAW)
          onSale
          shortDescription(format: RAW)
          description(format: RAW)
          image { sourceUrl }
        }
        ... on Product {
          productCategories {
            nodes {
              slug
              name
              parent {
                node {
                  slug
                  name
                }
              }
            }
          }
          terms(first: 10) {
            nodes {
              taxonomyName
              name
            }
          }
        }
      }
    }
  }
`

type FeedProduct = {
  databaseId: number
  name: string
  slug: string
  sku?: string
  rawRegularPrice?: string
  rawSalePrice?: string
  onSale?: boolean
  stockStatus?: string
  shortDescription?: string
  description?: string
  image?: { sourceUrl?: string }
  productCategories?: {
    nodes?: Array<{
      slug?: string
      name?: string
      parent?: { node?: { slug?: string; name?: string } }
    }>
  }
  terms?: {
    nodes?: Array<{ taxonomyName?: string; name?: string }>
  }
}

let cachedXml: string | null = null
let cacheTimestamp = 0
const CACHE_TTL_MS = 60 * 60 * 1000 // 1 hour

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

function mapAvailability(stockStatus?: string): string {
  switch (stockStatus) {
    case 'IN_STOCK': return 'in_stock'
    case 'ON_BACKORDER': return 'backorder'
    case 'OUT_OF_STOCK': return 'out_of_stock'
    default: return 'out_of_stock'
  }
}

function formatPrice(raw?: string): string | null {
  if (!raw) return null
  const cleaned = raw.replace(/[^0-9.]/g, '')
  const num = parseFloat(cleaned)
  if (isNaN(num) || num <= 0) return null
  return `${num.toFixed(2)} MUR`
}

function extractBrand(terms?: FeedProduct['terms']): string | null {
  const brandTerm = terms?.nodes?.find(
    (t) => t.taxonomyName === 'product_brand' || t.taxonomyName === '_product_brand',
  )
  return brandTerm?.name || null
}

function buildCategoryPath(categories?: FeedProduct['productCategories']): string | null {
  const cat = categories?.nodes?.[0]
  if (!cat?.name) return null
  if (cat.parent?.node?.name) return `${cat.parent.node.name} > ${cat.name}`
  return cat.name
}

function buildItem(product: FeedProduct, baseUrl: string): string | null {
  const path = buildProductPath(product)
  if (!path) return null

  const link = `${baseUrl}${path}`
  const imageUrl = product.image?.sourceUrl
  if (!imageUrl) return null

  const rawDesc = product.shortDescription || product.description || ''
  const description = stripHtml(rawDesc)
  if (!description) return null

  const price = formatPrice(product.onSale ? product.rawSalePrice : product.rawRegularPrice)
    || formatPrice(product.rawRegularPrice)
  if (!price) return null

  const brand = extractBrand(product.terms)
  const categoryPath = buildCategoryPath(product.productCategories)

  const lines: string[] = [
    '    <item>',
    `      <g:id>${product.databaseId}</g:id>`,
    `      <g:title>${escapeXml(product.name)}</g:title>`,
    `      <g:description>${escapeXml(description.slice(0, 5000))}</g:description>`,
    `      <g:link>${escapeXml(link)}</g:link>`,
    `      <g:image_link>${escapeXml(imageUrl)}</g:image_link>`,
    `      <g:availability>${mapAvailability(product.stockStatus)}</g:availability>`,
    `      <g:price>${price}</g:price>`,
    `      <g:condition>new</g:condition>`,
  ]

  if (product.onSale && product.rawSalePrice) {
    const salePrice = formatPrice(product.rawSalePrice)
    const regularPrice = formatPrice(product.rawRegularPrice)
    if (salePrice && regularPrice && salePrice !== regularPrice) {
      lines.push(`      <g:sale_price>${salePrice}</g:sale_price>`)
      // When sale_price is present, g:price should be the regular price
      lines.splice(
        lines.findIndex((l) => l.includes('<g:price>')),
        1,
        `      <g:price>${regularPrice}</g:price>`,
      )
    }
  }

  if (brand) lines.push(`      <g:brand>${escapeXml(brand)}</g:brand>`)
  if (product.sku) lines.push(`      <g:mpn>${escapeXml(product.sku)}</g:mpn>`)
  if (categoryPath) lines.push(`      <g:product_type>${escapeXml(categoryPath)}</g:product_type>`)

  lines.push('    </item>')
  return lines.join('\n')
}

async function fetchFeedPage(gqlHost: string, appHost: string, after: string | null) {
  const response = await fetch(gqlHost, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: appHost,
    },
    body: JSON.stringify({
      query: FEED_QUERY,
      variables: { after, first: 100 },
    }),
  })

  if (!response.ok) {
    throw new Error(`Merchant feed GraphQL request failed with status ${response.status}`)
  }

  const payload = await response.json()
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((e: { message: string }) => e.message).join('; '))
  }

  return payload.data
}

async function generateFeedXml(): Promise<string> {
  const runtimeConfig = useRuntimeConfig()
  const baseUrl = (
    process.env.APP_HOST
    || runtimeConfig.public.FRONT_END_URL
    || CANONICAL_SITE_URL
  ).replace(/\/$/, '')

  const gqlHost = String(
    process.env.GQL_HOST
      || (runtimeConfig.public?.['graphql-client'] as { clients?: { default?: { host?: string } } })?.clients?.default?.host
      || 'https://be.dragonelectronics.mu/graphql',
  )

  const items: string[] = []
  let after: string | null = null

  do {
    const data = await fetchFeedPage(gqlHost, baseUrl, after)
    const products: FeedProduct[] = data.products?.nodes || []

    for (const product of products) {
      const item = buildItem(product, baseUrl)
      if (item) items.push(item)
    }

    after = data.products?.pageInfo?.hasNextPage ? data.products.pageInfo.endCursor : null
  } while (after)

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">',
    '  <channel>',
    `    <title>Dragon Electronics</title>`,
    `    <link>${escapeXml(baseUrl)}</link>`,
    `    <description>Dragon Electronics product feed for Google Merchant Center</description>`,
    ...items,
    '  </channel>',
    '</rss>',
  ].join('\n')
}

export async function getMerchantFeedXml(): Promise<string> {
  const now = Date.now()
  if (cachedXml && (now - cacheTimestamp) < CACHE_TTL_MS) {
    return cachedXml
  }

  cachedXml = await generateFeedXml()
  cacheTimestamp = now
  return cachedXml
}
