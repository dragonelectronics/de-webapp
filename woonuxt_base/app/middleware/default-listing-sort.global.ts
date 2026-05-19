const listingRouteNames = new Set([
  'product-category-page',
  'product-category-page-pager',
  'brand-page',
])

const seoPaths = new Set(['/sitemap.xml', '/robots.txt', '/sitemap_index.xml'])

export default defineNuxtRouteMiddleware((to) => {
  if (seoPaths.has(to.path) || to.path.startsWith('/__sitemap__')) return
  if (/\.(xml|txt)$/i.test(to.path)) return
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
