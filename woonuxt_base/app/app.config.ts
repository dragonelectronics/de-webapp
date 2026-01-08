/**
 * App configuration.
 * This file is used to configure the app settings.
 * Below are the default values.
 */
export default defineAppConfig({
  siteName: 'Dragon Electronics',
  shortDescription: 'Dragon Electronics is the official distributor of LG Electronics, Ariston, Turboair and Ufesa in Mauritius.',
  description: `For over six decades, Dragon Electronics has proudly served as the exclusive representative of world-renowned brands like LG, Ariston, TurboAir, and Ufesa. With a legacy built on reliability, innovation, and service, we remain committed to delivering quality products and exceptional customer service to homes and businesses across the island.`,
  baseUrl: 'https://v3.woonuxt.com',
  siteImage: 'https://user-images.githubusercontent.com/5116925/218879668-f4c1f9fd-bef4-44b0-bc7f-e87d994aa3a1.png',
  storeSettings: {
    autoOpenCart: false,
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
      'OLED 4K',
      'QNED evo MiniLED Ai',
      'QNED 4K',
      'UHD 4K'
    ]
  },
});
