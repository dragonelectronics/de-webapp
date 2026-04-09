<script lang="ts" setup>
const { baseUrl } = useAppConfig();
const { data } = await useAsyncGql('getProductCategories');
const productCategories = data.value.productCategories?.nodes as ProductCategory[];

useSeoMeta({
  title: 'Product Categories',
  description: 'Browse all product categories at Dragon Electronics — TVs, air conditioners, appliances and more.',
  ogTitle: 'Product Categories',
  ogDescription: 'Browse all product categories at Dragon Electronics — TVs, air conditioners, appliances and more.',
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/shop` }],
});
</script>

<template>
  <main class="container">
    <div v-if="productCategories?.length" class="grid grid-cols-2 gap-4 my-6 md:grid-cols-3 lg:gap-8 xl:grid-cols-4">
      <CategoryCard v-for="(category, i) in productCategories" :key="i" :node="category" :image-loading="i <= 2 ? 'eager' : 'lazy'" />
    </div>
  </main>
</template>
