import { PROTECTED_ROUTE_SLUGS } from '~/config/protected-route-slugs'

export default defineNuxtRouteMiddleware((to) => {
  const firstSegment = to.path.split('/')[1]

  if (firstSegment && (PROTECTED_ROUTE_SLUGS as readonly string[]).includes(firstSegment) && to.name === 'product-category-page') {
    return abortNavigation()
  }
})
