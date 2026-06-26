/**
 * App configuration.
 * This file is used to configure the app settings.
 * Below are the default values.
 */
import { CANONICAL_SITE_URL } from './config/canonical-site-url'

export default defineAppConfig({
  siteName: 'Dragon Electronics',
  shortDescription: 'Dragon Electronics is the official distributor of LG Electronics, Ariston, Turboair and Ufesa in Mauritius.',
  description: `For over six decades, Dragon Electronics has proudly served as the exclusive representative of world-renowned brands like LG, Ariston, TurboAir, and Ufesa. With a legacy built on reliability, innovation, and service, we remain committed to delivering quality products and exceptional customer service to homes and businesses across the island.`,
  baseUrl: CANONICAL_SITE_URL,
  /** Default og:image for non-product pages (path under public/) */
  siteImage: '/favicon/android-chrome-512x512.png',
  storeSettings: {
    autoOpenCart: true,
    showReviews: false,
    showFilters: true,
    showOrderByDropdown: true,
    showSKU: false,
    showRelatedProducts: true,
    showProductCategoriesOnSingleProduct: true,
    showBreadcrumbOnSingleProduct: true,
    showMoveToWishlist: true,
    hideBillingAddressForVirtualProducts: false,
    initStoreOnUserActionToReduceServerLoad: true,
    saleBadge: 'percent', // 'percent', 'onSale' or 'hidden'
    socialLoginsDisplay: 'buttons', // 'buttons' or 'icons'
  },
  // Custom sort order for subcategories per category
  // Key: category slug, Value: array of subcategory names in desired order
  categorySubcategorySort: {
    'tv': [
      'UHD 4K',
      'QNED 4K',
      'QNED evo MiniLED Ai',
      'OLED 4K'
    ]
  },
});
