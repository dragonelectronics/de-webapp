<script setup lang="ts">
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
const { data } = await useAsyncGql('getProducts', { first: 9999, taxonomyFilter });
let productsByBrand = (data.value?.products?.nodes || []) as Product[];

// Retry once if empty (handles intermittent backend/cache)
if (productsByBrand.length === 0) {
  const retry = await GqlGetProducts({ first: 9999, taxonomyFilter });
  productsByBrand = (retry?.products?.nodes || []) as Product[];
}

setProducts(productsByBrand);

// Don't add filter=brand[slug] on load: keeps URL as /brand/lg so new-tab and client nav don't hit CORS
onMounted(() => {
  if (!isQueryEmpty.value) updateProductList();
});

watch(
  () => route.query,
  () => {
    if (route.name !== 'brand-page') return;
    updateProductList();
  },
);

useHead({
  title: `${brandInfo.name || 'Brand'} Products`,
  meta: [
    { 
      id: 'description', 
      name: 'description', 
      content: `Shop ${brandInfo.name || 'brand'} products - ${productsByBrand.length} items available` 
    }
  ],
});
</script>

<template>
  <div class="w-[90%] mx-auto" v-if="productsByBrand.length">
    <div class="flex items-start gap-16">
      <Filters v-if="storeSettings.showFilters" :hide-categories="true" :hide-brand-filter="true" class="hidden xl:block" />

      <div class="flex-1 min-w-0">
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

