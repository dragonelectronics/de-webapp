<script setup lang="ts">
const { generateCategoryUrl } = useHelpers();

const { product } = defineProps<{ product: Product }>();

const primaryCategory = computed(() => product.productCategories?.nodes[0]);

// Build breadcrumb hierarchy: parent > child > product
const format = computed(() => {
  const breadcrumbs: Array<{ name: string; slug?: string }> = [];
  
  if (primaryCategory.value) {
    // If category has a parent, add parent first
    if (primaryCategory.value.parent?.node) {
      breadcrumbs.push({
        name: primaryCategory.value.parent.node.name,
        slug: generateCategoryUrl(primaryCategory.value.parent.node.slug),
      });
    }
    
    // Add the primary category
    breadcrumbs.push({
      name: primaryCategory.value.name,
      slug: generateCategoryUrl(primaryCategory.value.slug || ''),
    });
  }
  
  // Add product name
  breadcrumbs.push({ name: product.name });
  
  return breadcrumbs;
});
</script>

<template>
  <div class="hidden lg:flex text-sm leading-none text-gray-400 gap-1 items-center">
    <span>
      <NuxtLink to="/" class="hover:text-primary">{{ $t('messages.general.home') }}</NuxtLink>
      <span> /</span>
    </span>
    <span v-for="(link, i) in format" :key="link.name || i">
      <NuxtLink v-if="link.slug" :to="decodeURIComponent(link.slug)" class="hover:text-primary">{{ link.name }}</NuxtLink>
      <span v-else class="text-gray-800">{{ link.name }}</span>
      <span v-if="i + 1 < format.length"> /</span>
    </span>
  </div>
</template>
