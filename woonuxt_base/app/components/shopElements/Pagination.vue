<script setup lang="ts">
const route = useRoute();
const { productsPerPage } = useHelpers();
const { products } = useProducts();

// TODO: Refactor all this logic. It's a mess.
const currentQuery = computed(() => {
  const query = route.query;
  const queryKeys = Object.keys(query);
  let currentQuery = '';
  if (queryKeys.length > 0) {
    queryKeys.forEach((key, index) => {
      currentQuery += index === 0 ? `${key}=${query[key]}` : `&${key}=${query[key]}`;
    });
  }
  return decodeURIComponent(currentQuery);
});

const page = ref(route.params.pageNumber ? parseInt(route.params.pageNumber as string) : 1);
const numberOfPages = computed<number>(() => Math.ceil(products.value.length / productsPerPage || 1));

// Generate smart page range (max 5 visible pages)
const visiblePages = computed(() => {
  const total = numberOfPages.value;
  const current = page.value;
  const maxVisible = 5;
  
  if (total <= maxVisible) {
    // If total pages <= 5, show all
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  
  // Smart range calculation
  let start = Math.max(1, current - 2);
  let end = Math.min(total, start + maxVisible - 1);
  
  // Adjust start if we're near the end
  if (end - start < maxVisible - 1) {
    start = Math.max(1, end - maxVisible + 1);
  }
  
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
});

// Determine the correct base URL based on current route
const getBaseUrl = () => {
  const routeName = route.name;
  
  // If we're on a category page, use category URL structure
  if (routeName === 'product-category-page' || routeName === 'product-category-page-pager') {
    const categorySlug = route.params.categorySlug;
    return `/shop/${categorySlug}/page`;
  }
  
  // Default to shop page URL structure
  return '/shop/page';
};

const prevSrc = (pageNumber: number) => {
  const baseUrl = getBaseUrl();
  if (currentQuery.value === '') {
    return decodeURIComponent(`${baseUrl}/${pageNumber > 1 ? pageNumber - 1 : pageNumber}`);
  } else {
    return decodeURIComponent(
      pageNumber > 1 ? `${baseUrl}/${pageNumber - 1}/?${currentQuery.value}` : `${baseUrl}/${pageNumber}/?${currentQuery.value}`,
    );
  }
};

const nextSrc = (pageNumber: number) => {
  const baseUrl = getBaseUrl();
  if (currentQuery.value === '') {
    return decodeURIComponent(`${baseUrl}/${pageNumber < numberOfPages.value ? pageNumber + 1 : pageNumber}`);
  } else {
    return decodeURIComponent(
              pageNumber < numberOfPages.value ? `${baseUrl}/${pageNumber + 1}/?${currentQuery.value}` : `${baseUrl}/${pageNumber}/?${currentQuery.value}`,
    );
  }
};

const numberSrc = (pageNumber: number) => {
  const baseUrl = getBaseUrl();
  if (currentQuery.value === '') {
    return decodeURIComponent(`${baseUrl}/${pageNumber}`);
  } else {
          return decodeURIComponent(`${baseUrl}/${pageNumber}/?${currentQuery.value}`);
  }
};
</script>

<template>
  <div class="flex justify-center mt-8 mb-16 col-span-full">
    <!-- Pagination -->
    <nav v-if="numberOfPages && numberOfPages > 1" class="flex items-center gap-2" aria-label="Pagination">
      <!-- PREV -->
      <NuxtLink
        :to="prevSrc(page)"
        :disabled="page == 1"
        :class="{ 'opacity-50 cursor-not-allowed pointer-events-none': page == 1 }"
        :aria-disabled="page == 1"
        aria-label="Previous"
        class="flex items-center justify-center w-10 h-10 rounded-full border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 transition-colors">
        <Icon name="ion:chevron-back-outline" size="16" />
      </NuxtLink>

      <!-- FIRST PAGE (if not in visible range) -->
      <template v-if="visiblePages[0] > 1">
        <NuxtLink
          :to="numberSrc(1)"
          class="flex items-center justify-center w-10 h-10 rounded-full border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 transition-colors">
          1
        </NuxtLink>
        <span v-if="visiblePages[0] > 2" class="text-gray-400">...</span>
      </template>

      <!-- VISIBLE PAGE NUMBERS -->
      <NuxtLink
        v-for="pageNumber in visiblePages"
        :key="pageNumber"
        :to="numberSrc(pageNumber)"
        :aria-current="pageNumber === page ? 'page' : undefined"
        :class="[
          'flex items-center justify-center w-10 h-10 rounded-full border transition-colors font-medium',
          pageNumber === page 
            ? 'bg-accent border-accent text-white' 
            : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
        ]">
        {{ pageNumber }}
      </NuxtLink>

      <!-- LAST PAGE (if not in visible range) -->
      <template v-if="visiblePages[visiblePages.length - 1] < numberOfPages">
        <span v-if="visiblePages[visiblePages.length - 1] < numberOfPages - 1" class="text-gray-400">...</span>
        <NuxtLink
          :to="numberSrc(numberOfPages)"
          class="flex items-center justify-center w-10 h-10 rounded-full border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 transition-colors">
          {{ numberOfPages }}
        </NuxtLink>
      </template>

      <!-- NEXT -->
      <NuxtLink
        :to="nextSrc(page)"
        :disabled="page === numberOfPages"
        :class="{ 'opacity-50 cursor-not-allowed pointer-events-none': page === numberOfPages }"
        :aria-disabled="page === numberOfPages"
        aria-label="Next"
        class="flex items-center justify-center w-10 h-10 rounded-full border border-gray-300 bg-white text-gray-600 hover:bg-gray-50 transition-colors">
        <Icon name="ion:chevron-forward-outline" size="16" />
      </NuxtLink>

      <!-- PAGE INFO -->
      <div class="ml-4 text-sm text-gray-500 hidden sm:block">
        Page {{ page }} of {{ numberOfPages }}
      </div>
    </nav>
  </div>
</template>

<style lang="postcss" scoped>
/* All styling is now handled with Tailwind classes in the template */
</style>
