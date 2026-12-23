<script setup lang="ts">
import { isProtectedRouteSlug } from '~/config/protected-route-slugs'
import { isLikelyLegacySkuSlug } from '~/utils/legacy-url'

definePageMeta({
  // Keep listing in memory so Back from a product restores instantly
  // (no remount / no fresh /_nuxt chunk storm).
  keepalive: true,
  key: (route) => route.path,
  validate(route) {
    const slug = route.params.categorySlug as string
    if (!slug || isProtectedRouteSlug(slug)) return false
    return true
  },
});

const { setProducts, updateProductList } = useProducts();
const { syncFilterQueryFromRoute } = useFiltering();
const appConfig = useAppConfig() as any;
const storeSettings = appConfig?.storeSettings || { showFilters: true, showOrderByDropdown: true };
const route = useRoute();
const { t } = useI18n();
const slug = computed(() => route.params.categorySlug as string);
// Pages that show products grouped by sub-category
const groupedPages = ['menu-aircon', 'audio', 'built-in-appliance', 'kitchen-hood', 'washing-machine-dryer', 'refrigerator-freezer'];

const { data } = await useAsyncGql('getProducts', { slug: slug.value, first: 150 });
const productsInCategory = computed(() => (data.value?.products?.nodes || []) as Product[]);

if (!productsInCategory.value.length) {
  const { data: categoryData } = await useAsyncGql('getProductCategory', { slug: slug.value });
  if (!categoryData.value?.productCategory) {
    const isLegacySku = isLikelyLegacySkuSlug(slug.value);
    throw showError({
      statusCode: 404,
      statusMessage: isLegacySku
        ? t('messages.errors.productDiscontinued.title')
        : t('messages.errors.pageNotFound.title'),
      data: { variant: isLegacySku ? 'discontinued-product' : 'page-not-found' },
    });
  }
}

// Get category info for SEO
const categoryInfo = computed(() => productsInCategory.value[0]?.productCategories?.nodes?.find(
  (cat) => cat.slug === slug.value,
));

watch(
  productsInCategory,
  (products) => {
    setProducts(products);
    updateProductList();
  },
  { immediate: true },
);

watch(
  () => route.query,
  () => {
    if (route.name !== 'product-category-page' && route.name !== 'product-category-page-pager') return;
    updateProductList();
  },
  { immediate: true },
);

// KeepAlive: global useProducts() is shared — restore this category's catalog when re-shown.
onActivated(() => {
  syncFilterQueryFromRoute();
  setProducts(productsInCategory.value);
  updateProductList();
});

const { baseUrl } = useAppConfig();

useSeoMeta({
  title: () => `${categoryInfo.value?.name || 'Products'}`,
  ogUrl: `${baseUrl}/${slug.value}`,
  description: () => `Shop ${categoryInfo.value?.name || 'products'} at Dragon Electronics. Browse our range of quality ${categoryInfo.value?.name?.toLowerCase() || 'products'} available in Mauritius.`,
  ogTitle: () => `${categoryInfo.value?.name || 'Products'}`,
  ogDescription: () => `Shop ${categoryInfo.value?.name || 'products'} at Dragon Electronics. Browse our range of quality ${categoryInfo.value?.name?.toLowerCase() || 'products'} available in Mauritius.`,
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/${slug.value}` }],
});
</script>

<template>
  <div class="w-[90%] mx-auto">
    <div class="flex items-start gap-16">
      <!-- Left Column: Filters (banners are now inside Filters component) -->
      <!-- Filters always rendered - CSS handles mobile (fixed overlay) and desktop (sidebar) positioning -->
      <Filters v-if="storeSettings?.showFilters" :hide-categories="true" />

      <!-- Right Column: Product Grid Area -->
      <div class="flex-1 min-w-0">
        <h1 v-if="categoryInfo?.name" class="text-2xl font-bold mt-8">{{ categoryInfo.name }}</h1>
        <div class="flex items-center justify-between w-full gap-4 md:gap-8">
          <ShowFilterTrigger v-if="storeSettings?.showFilters" class="xl:hidden" />
          <ProductResultCount class="flex-1" :class="{ invisible: groupedPages.includes(slug) }" />
          <OrderByDropdown class="hidden md:inline-flex" v-if="storeSettings?.showOrderByDropdown" />
        </div>
        
        <!-- Banner Above Grid -->
        <CategoryBanners position="above-grid" />
        
        <ProductGridByCategory v-if="groupedPages.includes(slug)" :parent-slug="slug" />
        <ProductGrid v-else card-type="alternate" />
      </div>
    </div>
  </div>
</template>
