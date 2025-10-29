<script setup lang="ts">
const { setProducts, updateProductList } = useProducts();
const route = useRoute();
const { storeSettings } = useAppConfig();
const { isQueryEmpty } = useHelpers();

const { data, error } = await useAsyncGql('getProducts');
const allProducts = data.value?.products?.nodes as Product[] || [];

// Only set products if we have valid data
if (allProducts && Array.isArray(allProducts)) {
  setProducts(allProducts);
} else {
  // If GraphQL fails, set empty array to prevent crashes
  setProducts([]);

  // Log the error for debugging
  if (error.value) {
    console.error('GraphQL Error:', error.value);
  } else if (!data.value) {
    console.error('No data received from GraphQL endpoint');
  } else if (!data.value.products) {
    console.error('No products field in GraphQL response');
  }
}

onMounted(() => {
  if (!isQueryEmpty.value) updateProductList();
});

watch(
  () => route.query,
  () => {
    if (route.name !== 'products') return;
    updateProductList();
  },
);

useHead({
  title: `Products`,
  meta: [{ name: 'description', content: 'Discover our products' }],
});
</script>

<template>
  <div class="mt-8 md:mt-8 rounded-full">
    <Banner image-src="/images/banners/crt_new.webp" alt="Customer Relationship Team" />
  </div>
  <div class="w-[90%] mx-auto" v-if="allProducts.length">
    <div class="flex items-start gap-16">
      <Filters v-if="storeSettings.showFilters" class="hidden xl:block" />
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between w-full gap-4 mt-8 md:gap-8">
          <ShowFilterTrigger v-if="storeSettings.showFilters" class="xl:hidden" />
          <OrderByDropdown class="hidden md:inline-flex ml-auto" v-if="storeSettings.showOrderByDropdown" />
        </div>
        <ProductGrid card-type="alternate" />
      </div>
    </div>
  </div>
  <NoProductsFound v-else>Could not fetch products from your store. Please check your configuration.</NoProductsFound>
</template>
