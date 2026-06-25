/** Keep in sync with `robots.disallow` in nuxt.config.ts */
const DISALLOW_PATHS = [
  '/api',
  '/cart',
  '/checkout',
  '/my-account',
  '/oauth',
  '/order-summary',
  '/wishlist',
  '/compare',
  '/shop',
]

export function buildRobotsTxt(siteUrl: string): string {
  const base = siteUrl.replace(/\/$/, '')
  return [
    'User-agent: *',
    'Allow: /',
    ...DISALLOW_PATHS.map((path) => `Disallow: ${path}`),
    '',
    `Sitemap: ${base}/sitemap.xml`,
  ].join('\n')
}
