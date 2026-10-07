<script setup lang="ts">
definePageMeta({
  keepalive: true,
});

const { setProducts, updateProductList } = useProducts();
const { loadSearchPageProducts } = useSearching();
const { storeSettings } = useAppConfig();
const route = useRoute();
const { t } = useI18n();

const searchTerm = computed(() => ((route.query.search as string) || '').trim());
const isLoadingResults = ref(false);

async function refreshSearchResults(): Promise<void> {
  if (route.name !== 'search') return;

  if (!searchTerm.value) {
    setProducts([]);
    return;
  }

  isLoadingResults.value = true;
  try {
    const products = await loadSearchPageProducts(searchTerm.value);
    setProducts(products);
    updateProductList();
  } finally {
    isLoadingResults.value = false;
  }
}

watch(searchTerm, () => {
  refreshSearchResults();
});

// Awaited in setup (not an immediate watcher) so SSR serialises the results
// instead of the loading state.
await refreshSearchResults();

watch(
  () => [route.query.orderby, route.query.order],
  () => {
    if (route.name !== 'search' || !searchTerm.value || isLoadingResults.value) return;
    updateProductList();
  },
);

onActivated(() => {
  if (route.name !== 'search') return;
  refreshSearchResults();
});

const { baseUrl } = useAppConfig();

useSeoMeta({
  title: () => (searchTerm.value
    ? t('messages.shop.searchResultsTitle', { query: searchTerm.value })
    : t('messages.shop.searchPageTitle')),
  ogUrl: `${baseUrl}/search`,
  description: () => (searchTerm.value
    ? t('messages.shop.searchResultsDescription', { query: searchTerm.value })
    : t('messages.shop.searchPageDescription')),
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/search` }],
  meta: [{ name: 'robots', content: 'noindex, follow' }],
});
</script>

<template>
  <div class="w-[90%] mx-auto">
    <div v-if="!searchTerm" class="flex flex-col items-center justify-center py-12 md:py-16 text-center min-h-[55vh]">
      <img src="/images/empty.svg" alt="" class="w-48 mb-6 md:w-56" loading="lazy" decoding="async" />
      <h1 class="text-2xl font-bold mb-3">{{ t('messages.shop.searchPageTitle') }}</h1>
      <p class="text-gray-600 max-w-md mx-auto">{{ t('messages.shop.searchPagePrompt') }}</p>
    </div>

    <div v-else-if="isLoadingResults" class="py-16 flex justify-center">
      <LoadingIcon color="var(--color-accent)" />
    </div>

    <div v-else>
      <h1 class="text-2xl font-bold mt-8 mb-2">
        {{ t('messages.shop.searchResultsTitle', { query: searchTerm }) }}
      </h1>
      <div class="flex items-center justify-between w-full gap-4 mt-4 md:gap-8">
        <ProductResultCount class="flex-1" />
        <OrderByDropdown class="inline-flex" v-if="storeSettings?.showOrderByDropdown" />
      </div>
      <ProductGrid card-type="alternate" />
    </div>
  </div>
</template>
