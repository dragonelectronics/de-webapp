<script setup lang="ts">
import { categoryBanners, type CategoryBanner } from '~/config/categoryBanners';

const route = useRoute();
const props = defineProps<{
  position: 'below-sidebar' | 'above-grid';
}>();

const categorySlug = route.params.categorySlug as string;
const banners = computed(() => {
  const categoryBannerList = categoryBanners[categorySlug] || [];
  return categoryBannerList.filter(banner => banner.position === props.position);
});
</script>

<template>
  <div v-if="banners.length" class="category-banners" :class="`position-${position}`">
    <div 
      v-for="(banner, index) in banners" 
      :key="index"
      class="category-banner mb-4"
      :class="`banner-${banner.type}`"
    >
      <!-- Render image banner -->
      <NuxtLink 
        v-if="banner.link" 
        :to="banner.link"
        class="block"
      >
        <NuxtImg 
          :src="banner.image" 
          :alt="banner.alt || 'Category banner'" 
          class="w-full rounded-lg"
          loading="lazy"
        />
      </NuxtLink>
      <NuxtImg 
        v-else
        :src="banner.image" 
        :alt="banner.alt || 'Category banner'" 
        class="w-full rounded-lg"
        loading="lazy"
      />
    </div>
  </div>
</template>

<style scoped lang="postcss">
.category-banners.position-below-sidebar {
  @apply mt-4;
}

.category-banners.position-above-grid {
  @apply mb-6;
}

.category-banner {
  @apply w-full;
}

.category-banner img {
  @apply w-full h-auto object-contain;
}

/* Hover effect for clickable banners */
.category-banner a {
  @apply transition-opacity duration-200;
}

.category-banner a:hover {
  @apply opacity-90;
}
</style>

