const listingRouteNames = new Set([
  'product-category-page',
  'product-category-page-pager',
  'brand-page',
])

function isSeoFilePath(path: string): boolean {
  const normalized = path.replace(/\/$/, '') || '/'
  if (normalized === '/sitemap.xml' || normalized === '/robots.txt' || normalized === '/sitemap_index.xml') return true
  if (normalized.startsWith('/__sitemap__')) return true
  return /\.(xml|txt)$/i.test(normalized)
}

export default defineNuxtRouteMiddleware((to) => {
  if (isSeoFilePath(to.path)) return

  if (!to.name || !listingRouteNames.has(to.name as string)) return
  if (to.query.orderby || to.query.order) return

  return navigateTo(
    {
      path: to.path,
      query: { ...to.query, orderby: 'price', order: 'ASC' },
    },
    { replace: true },
  )
})
