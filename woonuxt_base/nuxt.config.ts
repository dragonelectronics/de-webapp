import { createResolver } from '@nuxt/kit';
const { resolve } = createResolver(import.meta.url);

export default defineNuxtConfig({
  devtools: { enabled: true },
  future: {
    compatibilityVersion: 4,
  },

  css: [resolve('./app/assets/css/fonts.css')],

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
        { rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css' }
      ],
      script: [
        { src: 'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js' }
      ],
    },
    pageTransition: { name: 'page', mode: 'default' },
  },

  plugins: [resolve('./app/plugins/init.ts')],

  components: [{ path: resolve('./app/components'), pathPrefix: false }],

  modules: ['woonuxt-settings', 'nuxt-graphql-client', '@nuxtjs/tailwindcss', '@nuxt/icon', '@nuxt/image', '@nuxtjs/i18n'],

   // ADD THIS BLOCK TO FIX THE ICON ERRORS
   icon: {
    mode: 'svg',
  },
  
  'graphql-client': {
    clients: {
      default: {
        host: process.env.GQL_HOST || 'http://localhost:8080/graphql',
        corsOptions: { mode: 'cors', credentials: 'omit' },
        headers: { 
          'Origin': process.env.APP_HOST || 'http://localhost:3000',
          'Content-Type': 'application/json'
        },
      },
    },
  },

  alias: {
    '#constants': resolve('./app/constants'),
    '#woo': '../.nuxt/gql/default',
  },

  hooks: {
    'pages:extend'(pages) {
      const addPage = (name: string, path: string, file: string) => {
        pages.push({ name, path, file: resolve(`./app/pages/${file}`) });
      };

      addPage('product-page-pager', '/shop/page/:pageNumber', 'products.vue');
      addPage('product-category-page-pager', '/shop/:categorySlug/page/:pageNumber', 'product-category/[slug].vue');
      addPage('product-page', '/shop/:categorySlug/:productSlug', 'product/[slug].vue');
      addPage('product-category-page', '/shop/:categorySlug', 'product-category/[slug].vue');
      addPage('shop', '/shop', 'products.vue');
      addPage('order-received', '/checkout/order-received/:orderId', 'order-summary.vue');
      addPage('order-summary', '/order-summary/:orderId', 'order-summary.vue');
    },
  },

  nitro: {
    routeRules: {
      '/checkout/order-received/**': { ssr: false },
      '/order-summary/**': { ssr: false },
    },
  },

  // Multilingual support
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
});
