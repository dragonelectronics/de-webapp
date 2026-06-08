export type SitemapStaticRoute = {
  loc: string
  changefreq?: 'daily' | 'weekly' | 'monthly'
  priority?: number
  lastmod?: string
}

/** Static URLs for sitemap (no /shop — categories use /{slug} only). */
export const SITEMAP_STATIC_ROUTES: SitemapStaticRoute[] = [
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
