import { createResolver } from '@nuxt/kit'
import { buildLegacyRouteRules } from './app/config/build-legacy-route-rules'
import { LEGACY_REDIRECTS } from './app/config/legacy-redirects'
import { CANONICAL_SITE_URL } from './app/config/canonical-site-url'

const { resolve } = createResolver(import.meta.url)
const legacyRouteRules = buildLegacyRouteRules(LEGACY_REDIRECTS)

// Hand-written content pages. They carry no live pricing or stock, so they only
// change on deploy and can outlive the short catalog TTL by a wide margin.
// /careers and /service-request are excluded on purpose (kept uncached below).
const STATIC_CONTENT_PATHS = [
  '/about',
  '/contact',
  '/faq',
  '/care-maintenance',
  '/care-guide',
  '/terms-and-conditions',
  '/digital-signage-displays',
  '/commercial-aircon',
  '/commercial-laundry',
  '/iptv-displays',
]
const staticContentRouteRules = Object.fromEntries(
  STATIC_CONTENT_PATHS.map((path) => [path, { swr: 86400 }]),
)
const siteUrl = (process.env.APP_HOST || CANONICAL_SITE_URL).replace(/\/$/, '')

export default defineNuxtConfig({
  devtools: { enabled: process.env.NODE_ENV === 'development' },
  compatibilityDate: '2026-03-25',

  dev: process.env.NODE_ENV === 'development',
  ssr: true,

  future: {
    compatibilityVersion: 4,
  },

  css: [resolve('./app/assets/css/container-fixes.css')],

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon/favicon-16x16.png' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon/favicon-32x32.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/favicon/apple-touch-icon.png' },
        { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/favicon/android-chrome-192x192.png' },
        { rel: 'icon', type: 'image/png', sizes: '512x512', href: '/favicon/android-chrome-512x512.png' },
        { rel: 'manifest', href: '/favicon/site.webmanifest' },
      ],
    },
    pageTransition: { name: 'page', mode: 'default' },
  },

  plugins: [
    resolve('./app/plugins/init.ts'),
    resolve('./app/plugins/swiper.client.ts'),
    resolve('./app/plugins/meta-pixel.client.ts'),
  ],

  components: [{ path: resolve('./app/components'), pathPrefix: false }],

  modules: [
    'woonuxt-settings',
    'nuxt-graphql-client',
    '@nuxtjs/tailwindcss',
    '@nuxt/icon',
    '@nuxt/image',
    '@nuxtjs/i18n',
    '@nuxtjs/google-fonts',
    'nuxt-gtag',
    '@nuxtjs/seo',
    'nuxt-schema-org',
  ],

  site: {
    url: siteUrl,
    name: 'Dragon Electronics',
  },

  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    exclude: [
      '/api/**',
      '/cart',
      '/checkout',
      '/checkout/**',
      '/my-account',
      '/my-account/**',
      '/oauth',
      '/oauth/**',
      '/order-summary',
      '/order-summary/**',
      '/wishlist',
      '/compare',
      '/search',
      '/shop',
    ],
  },

  robots: {
    sitemap: `${siteUrl}/sitemap.xml`,
    allow: ['/'],
    disallow: [
      '/api',
      '/cart',
      '/checkout',
      '/my-account',
      '/oauth',
      '/order-summary',
      '/wishlist',
      '/compare',
      '/search',
      '/shop',
    ],
  },

  gtag: {
    id: process.env.GTAG_ID,
    enabled: process.env.NODE_ENV === 'production',
    initialConsent: true,
  },

  googleFonts: {
    families: {
      Manrope: { wght: '200..800' },
      Orbitron: { wght: '400..900' },
      Inter: { wght: '100..900', ital: '100..900' },
    },
    display: 'swap',
    preload: true,
    prefetch: true,
    download: true,
    inject: true,
  },

  /**
   * Image optimization configuration
   */
  image: {
    quality: 80,
    format: ['webp'],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
    },
    // WordPress/WooCommerce specific domains
    domains: [
      'localhost:8080',
      'be.dragonelectronics.net',
      'dragonelectronics.net',
      'dragonelectronics.mu',
      'be.dragonelectronics.mu'
    ],
    // Enable lazy loading by default
    loading: 'lazy',
    // Placeholders are deliberately not enabled: @nuxt/image renders only the
    // placeholder in SSR HTML and swaps in the real src after hydration, so
    // images silently never appear if hydration is slow or fails.
    // Optimize for different densities
    densities: [1, 2],
    // Enable responsive images
    responsive: true,
    // Preset configurations for different use cases
    presets: {
      avatar: {
        modifiers: {
          format: 'webp',
          width: 150,
          height: 150,
          quality: 80
        }
      },
      product: {
        modifiers: {
          format: 'webp',
          quality: 85
        }
      },
      thumbnail: {
        modifiers: {
          format: 'webp',
          width: 300,
          height: 300,
          quality: 75,
          fit: 'cover'
        }
      }
    }
  },

  /**
   * FIX 1: Optimize @nuxt/icon
   * Forces Nuxt to import icons on-demand instead of bundling everything.
   */
  icon: {
    mode: 'svg',             // Render icons as SVGs
    serverBundle: false,     // ⬅️ This prevents bundling ALL @iconify icons server-side
    clientBundle: true       // Only bundle used icons client-side
  },

  /**
   * FIX 2: Stop Vite from pre-bundling ALL @iconify JSON sets
   */
  vite: {
    optimizeDeps: {
      exclude: ['@iconify-json/*', '@iconify-icons/*'],
      include: ['swiper', 'swiper/modules']
    },
    build: {
      sourcemap: false,
      chunkSizeWarningLimit: 1200,
    },
    server: {
      fs: {
        allow: ['..']
      },
    },
    // Faster rebuilds in development
    define: {
      __DEV__: process.env.NODE_ENV === 'development'
    }
  },

  // graphql-client config moved to runtimeConfig

  alias: {
    '#constants': resolve('./app/constants'),
    '#woo': '../.nuxt/gql/default',
  },

  hooks: {
    'pages:extend'(pages) {
      const addPage = (name: string, path: string, file: string) => {
        pages.push({ name, path, file: resolve(`./app/pages/${file}`) })
      }

      // Static routes FIRST (higher priority)
      addPage('order-received', '/checkout/order-received/:orderId', 'order-summary.vue')
      addPage('order-summary', '/order-summary/:orderId', 'order-summary.vue')

      // Dynamic routes LAST — slug pattern excludes dots so /sitemap.xml is not a category route
      const catSlug = '[^./]+'
      const productSlug = '[^/]+'
      addPage('brand-page', '/brand/:slug', 'brand/[slug].vue')
      addPage('brand-page-pager', '/brand/:slug/page/:pageNumber', 'brand/[slug].vue')
      addPage('promo-pager', '/promo/page/:pageNumber', 'promo.vue')
      addPage('product-category-page-pager', `/:categorySlug(${catSlug})/page/:pageNumber`, 'product-category/[slug].vue')
      addPage('product-page-hierarchical', `/:parentSlug(${catSlug})/:childSlug(${catSlug})/:productSlug(${productSlug})`, 'product/[slug].vue')
      addPage('product-page', `/:categorySlug(${catSlug})/:productSlug(${productSlug})`, 'product/[slug].vue')
      addPage('product-category-page', `/:categorySlug(${catSlug})`, 'product-category/[slug].vue')
    },
  },

  runtimeConfig: {
    // Private keys (only available on server-side)
    CONTACT_EMAIL: process.env.CONTACT_EMAIL || 'support@dragonelectronics.net',
    WP_APP_TOKEN: process.env.WP_APP_TOKEN || '',
    public: {
      FRONT_END_URL: siteUrl,
      'graphql-client': {
        clients: {
          default: {
            host: process.env.GQL_HOST || 'http://localhost:8080/graphql',
            // Codegen reads this file instead of introspecting the live API, so public
            // introspection can stay off. Regenerate after WPGraphQL plugin changes.
            schema: resolve('./app/schemas/wpgraphql.graphql'),
            // Browser requests go through the same-origin Nitro proxy (server/api/gql.ts).
            clientHost: `${siteUrl}/api/gql`,
            preferGETQueries: true,
            tokenStorage: {
              mode: 'cookie',
              name: 'gql:default',
              cookieOptions: {
                path: '/',
                maxAge: 60 * 60 * 24 * 5,
                secure: true,
                sameSite: 'lax',
              },
            },
            headers: {
              'Origin': process.env.APP_HOST || 'http://localhost:3000',
              'Content-Type': 'application/json'
            },
            fetchOptions: {
              mode: 'cors',
              credentials: 'include',
              cache: 'no-cache',
            },
          },
        },
      },
      WORDPRESS_URL: process.env.WORDPRESS_URL || 'https://be.dragonelectronics.net',
      CONTACT_EMAIL: process.env.CONTACT_EMAIL || 'support@dragonelectronics.net',
      META_PIXEL_ID: process.env.META_PIXEL_ID || '',
      MAPBOX_TOKEN: process.env.MAPBOX_TOKEN || '',
      CURRENCY_SYMBOL: process.env.CURRENCY_SYMBOL || 'Rs',
      MAX_PRICE: process.env.MAX_PRICE || 100000,
      GLOBAL_PRODUCT_ATTRIBUTES: [
        {
          slug: 'pa_size',
          label: 'Screen size',
          hideEmpty: true,
          showCount: true,
          openByDefault: true
        }
      ],
      WOO_NUXT_SEO: (process.env.WOO_NUXT_SEO && process.env.WOO_NUXT_SEO !== '') ? JSON.parse(process.env.WOO_NUXT_SEO) : [
        { provider: 'whatsapp', url: 'https://whatsapp.com/channel/0029VajHx7Y5K3zUufPRUW1u' },
        { provider: 'facebook', url: 'https://www.facebook.com/dragonelectronics/' },
        { provider: 'instagram', url: 'https://www.instagram.com/dragonelectronics/' },
        { provider: 'youtube', url: 'https://www.youtube.com/channel/UCAUu85Ly7gJCzPQwv2cyupw' },
        { provider: 'tiktok', url: 'https://www.tiktok.com/@dragonelectronics?is_from_webapp=1&sender_device=pc' },
        { provider: 'linkedin', url: 'https://www.linkedin.com/company/dragonelectronics' },
      ]
    }
  },

  nitro: {
    routeRules: {
      '/shop': { redirect: { to: '/', statusCode: 301 } },
      '/nov-pick': { redirect: { to: '/promo', statusCode: 301 } },
      '/nov-pick/**': { redirect: { to: '/promo', statusCode: 301 } },
      '/sitemap.xml': { swr: false, cache: false, appMiddleware: false },
      '/robots.txt': { swr: false, cache: false, appMiddleware: false },
      '/__sitemap__/**': { swr: false, cache: false, appMiddleware: false },
      ...legacyRouteRules,
      // Catalog pages (home, categories, products, brands) carry live prices,
      // so they stay on a short TTL. SWR serves the stale copy instantly and
      // revalidates in the background, so this costs backend calls, not TTFB.
      '/**': { swr: 300 },
      // Transformed images are immutable per URL — the transform and the source
      // are both encoded in the path, so a changed image yields a new URL.
      '/_ipx/**': { swr: 86400 },
      ...staticContentRouteRules,
      // `swr: false` alone does not opt out of the `/**` rule above — Nitro
      // merges the matched rules, so `cache: false` is required to actually
      // disable the cached handler (same pairing as the sitemap rules above).
      // Hashed build assets must not share the page SWR/LRU cache.
      '/_nuxt/**': { swr: false, cache: false },
      '/service-request': { swr: false, cache: false },
      '/careers': { swr: false, cache: false },
      '/my-account': { swr: false, cache: false },
      '/my-account/**': { swr: false, cache: false },
      '/checkout': { swr: false, cache: false },
      '/checkout/**': { swr: false, cache: false },
      '/cart': { swr: false, cache: false },
      '/api/**': { swr: false, cache: false },
      '/checkout/order-received/**': { ssr: false },
      '/order-summary/**': { ssr: false },
    },
    storage: {
      cache: {
        driver: 'lruCache',
        max: 500,
      },
      // Catalog GraphQL responses + search index, kept apart so they never evict cached pages.
      'gql-cache': {
        driver: 'lruCache',
        max: 1000,
      },
    },
    // Pre-compresses /_nuxt and /public at build time; the node-server preset
    // serves the .br/.gz variants when the client accepts them.
    compressPublicAssets: { gzip: true, brotli: true },
    preset: 'node-server',
    dev: process.env.NODE_ENV === 'development',
    minify: process.env.NODE_ENV !== 'development'
  },

  i18n: {
    locales: [
      { code: 'en_US', file: 'en-US.json', name: 'English 🇺🇸' },
      { code: 'fr_FR', file: 'fr-FR.json', name: 'Français 🇫🇷' },
    ],
    langDir: 'app/locales/',
    defaultLocale: 'en_US',
    strategy: 'no_prefix',
    restructureDir: false,
  },
})
