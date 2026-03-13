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

// Fetch products in chunks so staging (lower API limit) doesn't return empty
const CHUNK = 200;
const allProducts: Product[] = [];
let cursor: string | undefined;
let hasNext = true;
while (hasNext) {
  const res = await GqlGetProducts({ first: CHUNK, after: cursor ?? undefined });
  const nodes = (res?.products?.nodes || []) as Product[];
  allProducts.push(...nodes);
  hasNext = res?.products?.pageInfo?.hasNextPage === true;
  cursor = res?.products?.pageInfo?.endCursor ?? undefined;
}

// Filter products by brand (taxonomy product_brand or _product_brand)
const productsByBrand = allProducts.filter((product) => {
  return product.terms?.nodes?.find((term: any) =>
    (term.taxonomyName === 'product_brand' || term.taxonomyName === '_product_brand') &&
    term.slug === brandSlug
  );
});

setProducts(productsByBrand);

// Set brand filter in URL query if not already set
onMounted(() => {
  const currentFilter = route.query.filter as string;
  const hasBrandFilter = currentFilter?.includes('brand[');
  
  if (!hasBrandFilter) {
    router.replace({
      query: {
        ...route.query,
        filter: currentFilter ? `${currentFilter},brand[${brandSlug}]` : `brand[${brandSlug}]`
      }
    });
  }
  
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
      <Filters v-if="storeSettings.showFilters" :hide-categories="true" class="hidden xl:block" />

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

