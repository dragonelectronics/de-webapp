type SitemapEntry = {
  loc: string
  changefreq?: 'daily' | 'weekly' | 'monthly'
  priority?: number
}

type ProductNode = {
  slug?: string
  productCategories?: {
    nodes?: Array<{
      slug?: string
      parent?: {
        node?: {
          slug?: string
        }
      }
    }>
  }
}

const STATIC_ROUTES: SitemapEntry[] = [
  { loc: '/', changefreq: 'daily', priority: 1 },
  { loc: '/about', changefreq: 'monthly', priority: 0.7 },
  { loc: '/contact', changefreq: 'monthly', priority: 0.7 },
  { loc: '/faq', changefreq: 'monthly', priority: 0.6 },
  { loc: '/careers', changefreq: 'monthly', priority: 0.5 },
  { loc: '/service-request', changefreq: 'monthly', priority: 0.6 },
  { loc: '/care-maintenance', changefreq: 'monthly', priority: 0.6 },
  { loc: '/care-guide', changefreq: 'monthly', priority: 0.6 },
  { loc: '/terms-and-conditions', changefreq: 'monthly', priority: 0.4 },
  { loc: '/digital-signage-displays', changefreq: 'monthly', priority: 0.7 },
  { loc: '/commercial-aircon', changefreq: 'monthly', priority: 0.7 },
  { loc: '/commercial-laundry', changefreq: 'monthly', priority: 0.7 },
  { loc: '/iptv-displays', changefreq: 'monthly', priority: 0.7 },
]

const SITEMAP_QUERY = `
  query SitemapUrls($after: String, $first: Int = 100) {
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
        slug
        ... on Product {
          productCategories {
            nodes {
              slug
              parent {
                node {
                  slug
                }
              }
            }
          }
        }
      }
    }
    productCategories(first: 100, where: { hideEmpty: true }) {
      nodes {
        slug
      }
    }
    productBrands(first: 100) {
      nodes {
        slug
        count
      }
    }
  }
`

function normalizePath(path: string): string {
  if (path === '/') return path
  return `/${path.replace(/^\/+|\/+$/g, '')}`
}

function buildProductPath(product: ProductNode): string | null {
  if (!product.slug) return null

  const primaryCategory = product.productCategories?.nodes?.[0]
  if (!primaryCategory?.slug) return `/uncategorized/${product.slug}`

  const parentSlug = primaryCategory.parent?.node?.slug
  if (parentSlug) return `/${parentSlug}/${primaryCategory.slug}/${product.slug}`

  return `/${primaryCategory.slug}/${product.slug}`
}

function uniqueEntries(entries: SitemapEntry[]): SitemapEntry[] {
  const seen = new Set<string>()

  return entries.filter((entry) => {
    const loc = normalizePath(entry.loc)
    if (seen.has(loc)) return false

    seen.add(loc)
    entry.loc = loc
    return true
  })
}

async function fetchSitemapPage(gqlHost: string, appHost: string, after: string | null) {
  const response = await fetch(gqlHost, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: appHost,
    },
    body: JSON.stringify({
      query: SITEMAP_QUERY,
      variables: {
        after,
        first: 100,
      },
    }),
  })

  if (!response.ok) {
    throw new Error(`Sitemap GraphQL request failed with status ${response.status}`)
  }

  const payload = await response.json()
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error: { message: string }) => error.message).join('; '))
  }

  return payload.data
}

export default defineEventHandler(async () => {
  const runtimeConfig = useRuntimeConfig()
  const appHost = (process.env.APP_HOST || 'https://dragonelectronics.mu').replace(/\/$/, '')
  const gqlHost = String(
    process.env.GQL_HOST ||
      (runtimeConfig.public?.['graphql-client'] as any)?.clients?.default?.host ||
      'https://be.dragonelectronics.mu/graphql',
  )

  const entries: SitemapEntry[] = [...STATIC_ROUTES]
  let after: string | null = null

  try {
    do {
      const data = await fetchSitemapPage(gqlHost, appHost, after)
      const products = data.products?.nodes || []

      entries.push(
        ...products
          .map(buildProductPath)
          .filter(Boolean)
          .map((loc: string) => ({ loc, changefreq: 'weekly' as const, priority: 0.8 })),
      )

      if (!after) {
        entries.push(
          ...(data.productCategories?.nodes || [])
            .filter((category: { slug?: string }) => category.slug)
            .map((category: { slug: string }) => ({
              loc: `/${category.slug}`,
              changefreq: 'weekly' as const,
              priority: 0.8,
            })),
          ...(data.productBrands?.nodes || [])
            .filter((brand: { slug?: string; count?: number }) => brand.slug && Number(brand.count) > 0)
            .map((brand: { slug: string }) => ({
              loc: `/brand/${brand.slug}`,
              changefreq: 'weekly' as const,
              priority: 0.7,
            })),
        )
      }

      after = data.products?.pageInfo?.hasNextPage ? data.products.pageInfo.endCursor : null
    } while (after)
  } catch (error) {
    console.warn('[sitemap] Failed to load dynamic WooCommerce URLs', error)
  }

  return uniqueEntries(entries)
})
