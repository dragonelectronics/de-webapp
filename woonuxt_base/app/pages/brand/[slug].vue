<script setup lang="ts">
definePageMeta({
  keepalive: true,
});

const { setProducts, updateProductList } = useProducts();
const { isQueryEmpty } = useHelpers();
const { storeSettings } = useAppConfig();
const route = useRoute();
const router = useRouter();
const brandSlug = route.params.slug as string;

// Get brand info from the brands query
const { data: brandsData } = await useAsyncGql('getProductBrands');
const brandInfo = brandsData.value?.productBrands?.nodes?.find(
  (brand: any) => brand.slug === brandSlug
);

if (!brandInfo) {
  throw showError({ statusCode: 404, statusMessage: 'Brand not found' });
}

// Filter by brand ID (not slug) to avoid backend 500 for slug "lg" and other slug quirks.
const brandId = brandInfo.databaseId != null ? brandInfo.databaseId : undefined;
const taxonomyFilter = brandId != null
  ? { filters: [{ taxonomy: 'PRODUCT_BRAND' as any, ids: [brandId] }] }
  : { filters: [{ taxonomy: 'PRODUCT_BRAND' as any, terms: [brandSlug] }] };
let productsByBrand: Product[] = [];
const perPage = 40;
let after: string | null = null;
let hasNextPage = true;
let safetyCounter = 0;
const maxPages = 100;

try {
  while (hasNextPage && safetyCounter < maxPages) {
    const res = await GqlGetProductsLite({
      first: perPage,
      after,
      taxonomyFilter,
    });

    const pageNodes = (res?.products?.nodes || []) as Product[];
    productsByBrand.push(...pageNodes);

    hasNextPage = !!res?.products?.pageInfo?.hasNextPage;
    after = res?.products?.pageInfo?.endCursor || null;
    safetyCounter++;
  }
} catch (error) {
  // Avoid full page SSR crash if backend temporarily fails under load.
  console.error('Brand products query failed:', error);
}

setProducts(productsByBrand);

// Don't add filter=brand[slug] on load: keeps URL as /brand/lg so new-tab and client nav don't hit CORS
onMounted(() => {
  if (!isQueryEmpty.value) updateProductList();
});

watch(
  () => route.query,
  () => {
    if (route.name !== 'brand-page' && route.name !== 'brand-page-pager') return;
    updateProductList();
  },
);

onActivated(() => {
  setProducts(productsByBrand);
  updateProductList();
});

const { baseUrl } = useAppConfig();

useSeoMeta({
  title: `${brandInfo.name || 'Brand'} Products`,
  ogUrl: `${baseUrl}/brand/${brandSlug}`,
  description: `Shop ${brandInfo.name || 'brand'} products at Dragon Electronics. Discover the full range of ${brandInfo.name || 'brand'} appliances and electronics available in Mauritius.`,
  ogTitle: `${brandInfo.name || 'Brand'} Products`,
  ogDescription: `Shop ${brandInfo.name || 'brand'} products at Dragon Electronics. Discover the full range of ${brandInfo.name || 'brand'} appliances and electronics available in Mauritius.`,
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/brand/${brandSlug}` }],
});
</script>

<template>
  <div class="w-[90%] mx-auto" v-if="productsByBrand.length">
    <div class="flex items-start gap-16">
      <Filters v-if="storeSettings.showFilters" :hide-categories="true" :hide-brand-filter="true" class="hidden xl:block" />

      <div class="flex-1 min-w-0">
        <h1 class="text-2xl font-bold mt-8 mb-2">{{ brandInfo.name }} Products</h1>
        <div class="flex items-center justify-between w-full gap-4 mt-8 md:gap-8">
          <ShowFilterTrigger v-if="storeSettings.showFilters" class="xl:hidden" />
          <ProductResultCount class="flex-1" />
          <OrderByDropdown class="hidden md:inline-flex" v-if="storeSettings.showOrderByDropdown" />
        </div>
        <ProductGrid card-type="alternate" />
      </div>
    </div>
  </div>
  <div v-else class="w-[90%] mx-auto mt-8">
    <NoProductsFound />
  </div>
</template>

