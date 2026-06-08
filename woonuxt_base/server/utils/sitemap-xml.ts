import type { SitemapStaticRoute } from '~/config/sitemap-static-routes'

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function buildAbsoluteLoc(siteUrl: string, path: string): string {
  const base = siteUrl.replace(/\/$/, '')
  if (path === '/') return `${base}/`
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}

export function buildSitemapXml(entries: SitemapStaticRoute[], siteUrl: string): string {
  const body = entries.map((entry) => {
    const loc = escapeXml(buildAbsoluteLoc(siteUrl, entry.loc))
    const parts = ['  <url>', `    <loc>${loc}</loc>`]
    if (entry.lastmod) parts.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`)
    if (entry.changefreq) parts.push(`    <changefreq>${entry.changefreq}</changefreq>`)
    if (entry.priority != null) parts.push(`    <priority>${entry.priority}</priority>`)
    parts.push('  </url>')
    return parts.join('\n')
  }).join('\n')

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    body,
    '</urlset>',
  ].join('\n')
}
