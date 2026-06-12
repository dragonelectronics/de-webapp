<script setup lang="ts">
import { useSchemaOrg, defineBreadcrumb } from '#imports';
import { pickRootCategory } from '~/utils/build-product-path';

const { generateCategoryUrl } = useHelpers();

const { product } = defineProps<{ product: Product }>();

const rootCategorySlug = computed(() => pickRootCategory(product.productCategories?.nodes || []));

const rootCategoryName = computed(() => {
  const nodes = product.productCategories?.nodes || [];
  for (const cat of nodes) {
    const rootSlug = cat.parent?.node?.slug || cat.slug;
    if (rootSlug === rootCategorySlug.value) {
      return cat.parent?.node?.name || cat.name;
    }
  }
  return nodes[0]?.name || '';
});

const format = computed(() => {
  const breadcrumbs: Array<{ name: string; slug?: string }> = [];

  if (rootCategorySlug.value) {
    breadcrumbs.push({
      name: rootCategoryName.value,
      slug: generateCategoryUrl(rootCategorySlug.value),
    });
  }

  breadcrumbs.push({ name: product.name });

  return breadcrumbs;
});

useSchemaOrg([
  defineBreadcrumb({
    itemListElement: [
      { name: 'Home', item: '/' },
      ...format.value
        .filter((b) => b.slug)
        .map((b) => ({ name: b.name, item: b.slug! })),
      { name: product.name },
    ],
  }),
]);
</script>

<template>
  <nav aria-label="Breadcrumb" class="flex text-xs md:text-sm leading-none text-gray-400 gap-1 items-center overflow-x-auto whitespace-nowrap scrollbar-hide py-1">
    <span class="flex-shrink-0">
      <NuxtLink to="/" class="hover:text-primary">{{ $t('messages.general.home') }}</NuxtLink>
      <span> /</span>
    </span>
    <span v-for="(link, i) in format" :key="link.name || i" class="flex-shrink-0" :class="{ 'max-w-[200px] md:max-w-none truncate inline-block align-bottom': !link.slug }">
      <NuxtLink v-if="link.slug" :to="decodeURIComponent(link.slug)" class="hover:text-primary">{{ link.name }}</NuxtLink>
      <span v-else class="text-gray-800">{{ link.name }}</span>
      <span v-if="i + 1 < format.length"> /</span>
    </span>
  </nav>
</template>

<style scoped>
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>
