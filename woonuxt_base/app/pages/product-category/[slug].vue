<script setup lang="ts">
const { setProducts, updateProductList } = useProducts();
const { isQueryEmpty } = useHelpers();
const appConfig = useAppConfig() as any;
const storeSettings = appConfig?.storeSettings || { showFilters: true, showOrderByDropdown: true };
const route = useRoute();
const slug = route.params.categorySlug;

const { data } = await useAsyncGql('getProducts', { slug });
const productsInCategory = (data.value?.products?.nodes || []) as Product[];

// Get category info for SEO
const categoryInfo = productsInCategory[0]?.productCategories?.nodes?.find(
  (cat) => cat.slug === slug
);

setProducts(productsInCategory);

onMounted(() => {
  if (!isQueryEmpty.value) updateProductList();
});

watch(
  () => route.query,
  () => {
    if (route.name !== 'product-category-page') return;
    updateProductList();
  },
);

const { baseUrl } = useAppConfig();

useSeoMeta({
  title: `${categoryInfo?.name || 'Products'}`,
  description: `Shop ${categoryInfo?.name || 'products'} at Dragon Electronics. Browse our range of quality ${categoryInfo?.name?.toLowerCase() || 'products'} available in Mauritius.`,
  ogTitle: `${categoryInfo?.name || 'Products'}`,
  ogDescription: `Shop ${categoryInfo?.name || 'products'} at Dragon Electronics. Browse our range of quality ${categoryInfo?.name?.toLowerCase() || 'products'} available in Mauritius.`,
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/${slug}` }],
});
</script>

<template>
  <div class="w-[90%] mx-auto" v-if="productsInCategory.length">
    <div class="flex items-start gap-16">
      <!-- Left Column: Filters (banners are now inside Filters component) -->
      <!-- Filters always rendered - CSS handles mobile (fixed overlay) and desktop (sidebar) positioning -->
      <Filters v-if="storeSettings?.showFilters" :hide-categories="true" />

      <!-- Right Column: Product Grid Area -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between w-full gap-4 mt-8 md:gap-8">
          <ShowFilterTrigger v-if="storeSettings?.showFilters" class="xl:hidden" />
          <ProductResultCount class="flex-1" />
          <OrderByDropdown class="hidden md:inline-flex" v-if="storeSettings?.showOrderByDropdown" />
        </div>
        
        <!-- Banner Above Grid -->
        <CategoryBanners position="above-grid" />
        
        <ProductGrid card-type="alternate" />
      </div>
    </div>
  </div>
</template>
