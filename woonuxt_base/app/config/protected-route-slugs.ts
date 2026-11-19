/** Slugs that must not be treated as product category pages (see route-protection middleware). */
export const PROTECTED_ROUTE_SLUGS = [
  'about',
  'brand',
  'categories',
  'checkout',
  'contact',
  'faq',
  'my-account',
  'order-summary',
  'privacy-policy',
  'terms-and-conditions',
  'wishlist',
  'compare',
  'search',
  'nov-pick',
  'promo',
  'oauth',
  'shop',
  'api',
  'graphql',
  'wp-admin',
  'wp-json',
  'wp-content',
] as const

export function isProtectedRouteSlug(slug: string): boolean {
  return (PROTECTED_ROUTE_SLUGS as readonly string[]).includes(slug)
}
