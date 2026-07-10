<script setup lang="ts">
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const { scrollToTop } = useHelpers();
const filterQuery = useState<string>('filter', () => '');
const searchQuery = useState<string>('searchQuery', () => '');
const showSuggestions = useState<boolean>('showSuggestions', () => false);
const suggestions = useState<Product[]>('searchSuggestions', () => []);

function clearFiltersAndSearch(): void {
  searchQuery.value = '';
  filterQuery.value = '';
  showSuggestions.value = false;
  suggestions.value = [];

  const isSearchPage = route.name === 'search';
  const nextQuery = { ...route.query };
  delete nextQuery.filter;
  delete nextQuery.search;
  delete nextQuery.orderby;
  delete nextQuery.order;

  router.push({
    path: isSearchPage ? '/search' : route.path,
    query: Object.keys(nextQuery).length ? nextQuery : undefined,
  });

  scrollToTop();
}
</script>

<template>
  <div class="flex flex-col items-center justify-center py-8 min-h-[400px] md:min-h-[500px]">
    <img src="/images/empty.svg" alt="No Products Found" class="w-48 mb-8" loading="lazy" decoding="async" />
    <h3 class="mb-4 text-xl font-bold">{{ t('messages.shop.noProductsFound.title') }}</h3>
    <p class="text-center text-gray-600 max-w-md">{{ t('messages.shop.noProductsFound.subText') }}</p>
    <button
      type="button"
      class="bg-accent rounded-lg font-bold mt-8 text-center text-white text-sm px-6 py-2.5 hover:bg-accent-dark"
      @click="clearFiltersAndSearch">
      {{ t('messages.shop.noProductsFound.clearFiltersAndSearch') }}
    </button>
  </div>
</template>
