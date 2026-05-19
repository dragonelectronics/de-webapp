import { getRequestURL } from 'h3'
import { getSitemapUrls } from '../utils/get-sitemap-urls'
import { buildSitemapXml } from '../utils/sitemap-xml'
import { buildRobotsTxt } from '../utils/robots-txt'

/**
 * Serve SEO files at the Nitro layer so the Vue router never sees /sitemap.xml or /robots.txt
 * (catch-all category routes + listing middleware otherwise hijack these paths).
 */
export default defineEventHandler(async (event) => {
  const pathname = getRequestURL(event).pathname

  if (pathname !== '/sitemap.xml' && pathname !== '/robots.txt') return

  const config = useRuntimeConfig()
  const siteUrl = String(config.public.FRONT_END_URL || process.env.APP_HOST || 'https://dragonelectronics.mu')

  if (pathname === '/sitemap.xml') {
    const xml = buildSitemapXml(await getSitemapUrls(), siteUrl)
    setHeader(event, 'Content-Type', 'text/xml; charset=UTF-8')
    setHeader(event, 'Cache-Control', 'public, max-age=3600, must-revalidate')
    return xml
  }

  setHeader(event, 'Content-Type', 'text/plain; charset=UTF-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600, must-revalidate')
  return buildRobotsTxt(siteUrl)
})
