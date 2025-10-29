<script setup lang="ts">
const { setProducts, updateProductList } = useProducts();
const { isQueryEmpty } = useHelpers();
const { storeSettings } = useAppConfig();
const route = useRoute();
const slug = route.params.categorySlug;

console.log('Category page - slug:', slug, 'route name:', route.name);

const { data } = await useAsyncGql('getProducts', { slug });
const productsInCategory = (data.value?.products?.nodes || []) as Product[];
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

useHead({
  title: 'Products',
  meta: [{ id: 'description', name: 'description', content: 'Products' }],
});
</script>

<template>
  <div class="w-[90%] mx-auto" v-if="productsInCategory.length">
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
</template>
