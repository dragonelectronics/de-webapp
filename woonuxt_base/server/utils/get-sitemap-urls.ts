import { SITEMAP_STATIC_ROUTES, type SitemapStaticRoute } from '~/config/sitemap-static-routes'
import { isProtectedRouteSlug } from '~/config/protected-route-slugs'
import { buildProductPath } from '~/utils/build-product-path'
import { CANONICAL_SITE_URL } from '~/config/canonical-site-url'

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
          modifiedGmt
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

function uniqueEntries(entries: SitemapStaticRoute[]): SitemapStaticRoute[] {
  const seen = new Set<string>()

  return entries.filter((entry) => {
    const loc = normalizePath(entry.loc)
    if (seen.has(loc)) return false
    seen.add(loc)
    entry.loc = loc
    return true
  })
}

function toLastmod(dateGmt: string | undefined): string | undefined {
  return dateGmt ? new Date(dateGmt).toISOString().split('T')[0] : undefined
}

type SitemapProduct = {
  modifiedGmt?: string
  productCategories?: {
    nodes?: Array<{
      slug?: string
      parent?: { node?: { slug?: string } }
    }>
  }
}

function trackCategoryLastmods(product: SitemapProduct, map: Map<string, string>): void {
  const lastmod = toLastmod(product.modifiedGmt)
  if (!lastmod) return

  for (const cat of product.productCategories?.nodes || []) {
    const slugs = new Set<string>()
    if (cat.slug) slugs.add(cat.slug)
    if (cat.parent?.node?.slug) slugs.add(cat.parent.node.slug)

    for (const slug of slugs) {
      const prev = map.get(slug)
      if (!prev || lastmod > prev) map.set(slug, lastmod)
    }
  }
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
      variables: { after, first: 100 },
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

export async function getSitemapUrls(): Promise<SitemapStaticRoute[]> {
  const runtimeConfig = useRuntimeConfig()
  const appHost = (process.env.APP_HOST || runtimeConfig.public.FRONT_END_URL || CANONICAL_SITE_URL).replace(/\/$/, '')
  const gqlHost = String(
    process.env.GQL_HOST
      || (runtimeConfig.public?.['graphql-client'] as { clients?: { default?: { host?: string } } })?.clients?.default?.host
      || 'https://be.dragonelectronics.mu/graphql',
  )

  const entries: SitemapStaticRoute[] = [...SITEMAP_STATIC_ROUTES]
  const categoryLastmod = new Map<string, string>()
  let categoryNodes: Array<{ slug: string }> = []
  let brandNodes: Array<{ slug: string; count?: number }> = []
  let after: string | null = null

  try {
    do {
      const data = await fetchSitemapPage(gqlHost, appHost, after)
      const products = data.products?.nodes || []

      for (const product of products) {
        trackCategoryLastmods(product, categoryLastmod)
      }

      entries.push(
        ...products
          .map((p: any) => {
            const loc = buildProductPath(p)
            if (!loc) return null
            const lastmod = toLastmod(p.modifiedGmt)
            return { loc, changefreq: 'weekly' as const, priority: 0.8, lastmod }
          })
          .filter((e): e is NonNullable<typeof e> => Boolean(e)),
      )

      if (!after) {
        categoryNodes = data.productCategories?.nodes || []
        brandNodes = data.productBrands?.nodes || []
      }

      after = data.products?.pageInfo?.hasNextPage ? data.products.pageInfo.endCursor : null
    } while (after)

    entries.push(
      ...categoryNodes
        .filter((category) => category.slug && !isProtectedRouteSlug(category.slug))
        .map((category) => ({
          loc: `/${category.slug}`,
          changefreq: 'weekly' as const,
          priority: 0.8,
          lastmod: categoryLastmod.get(category.slug),
        })),
      ...brandNodes
        .filter((brand) => brand.slug && Number(brand.count) > 0)
        .map((brand) => ({
          loc: `/brand/${brand.slug}`,
          changefreq: 'weekly' as const,
          priority: 0.7,
        })),
    )
  } catch (error) {
    console.warn('[sitemap] Failed to load dynamic WooCommerce URLs', error)
  }

  return uniqueEntries(entries)
}
