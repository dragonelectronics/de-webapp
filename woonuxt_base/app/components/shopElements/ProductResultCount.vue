<script setup lang="ts">
const route = useRoute();
const { products } = useProducts();
const { productsPerPage } = useHelpers();
const page = ref(parseInt(route.params.pageNumber as string) || 1);

// Get category title if we're on a category page
const categoryTitle = computed(() => {
  // Check if we're on a category page
  const isCategoryPage = route.name === 'product-category-page' || route.name === 'product-category-page-pager';
  if (!isCategoryPage || !products.value.length) return null;
  
  const categorySlug = route.params.categorySlug as string;
  
  // First, try to find a direct match
  let categoryInfo = products.value[0]?.productCategories?.nodes?.find(
    (cat: any) => cat.slug === categorySlug
  );
  
  // If no direct match, check if the current slug is a parent category
  if (!categoryInfo) {
    categoryInfo = products.value[0]?.productCategories?.nodes?.find(
      (cat: any) => cat.parent?.node?.slug === categorySlug
    )?.parent?.node;
  }
  
  return categoryInfo?.name || null;
});
</script>

<template>
  <div class="text-sm font-light" v-if="products.length !== 0">
    <span v-if="categoryTitle" class="text-xl" style="font-weight: 600;">{{ categoryTitle }} : </span>
    <span>{{ $t('messages.shop.productResultCount.showing') + ' ' }}</span>
    <span class="font-normal">{{ (page - 1) * productsPerPage + 1 + ' ' }}</span>
    <span>{{ $t('messages.shop.productResultCount.to') + ' ' }}</span>
    <span class="font-normal">{{ Math.min(page * productsPerPage, products.length) + ' ' }}</span>
    (<span>{{ $t('messages.shop.productResultCount.of') }}</span> <span class="font-normal">{{ products.length }} {{ products.length === 1 ? 'Model' : 'Models' }}</span
    >)
  </div>
</template>
