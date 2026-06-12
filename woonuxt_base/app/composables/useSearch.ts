// `searchQuery` useState is the single reactive source for isSearchActive / searchProducts.
// The URL `?search=` param stays in sync with it (two-way) for shareable links and back/forward.
const LISTING_ROUTE_NAMES = new Set([
  'product-category-page',
  'product-category-page-pager',
  'brand-page',
  'brand-page-pager',
]);

const RECENT_PRODUCTS_CACHE_TTL_MS = 5 * 60 * 1000;

function matchesSearchQuery(product: Product, query: string): boolean {
  const q = query.toLowerCase().trim();
  if (!q) return false;
  if (product.name?.toLowerCase().includes(q)) return true;
  if ((product as any).sku?.toLowerCase().includes(q)) return true;

  const modelMeta = (product as any).metaData?.find(
    (m: { key: string; value: string }) => m.key === 'product_model',
  );
  if (modelMeta?.value?.toLowerCase().includes(q)) return true;

  return false;
}

export function useSearching() {
  const route = useRoute();
  const router = useRouter();

  const isShowingSearch = useState<boolean>('isShowingSearch', () => false);
  const searchQuery = useState<string>('searchQuery', () => (route.query.search as string) || '');
  const suggestions = useState<Product[]>('searchSuggestions', () => []);
  const isLoadingSuggestions = useState<boolean>('isLoadingSuggestions', () => false);
  const showSuggestions = useState<boolean>('showSuggestions', () => false);
  const recentProductsCache = useState<Product[]>('searchRecentProductsCache', () => []);
  const recentProductsCacheTime = useState<number>('searchRecentProductsCacheTime', () => 0);

  const isSearchActive = computed<boolean>(() => !!searchQuery.value.trim());

  function getSearchQuery(): string {
    return searchQuery.value.trim();
  }

  function setSearchQuery(search: string): void {
    const trimmed = search.trim();
    searchQuery.value = trimmed;

    if (LISTING_ROUTE_NAMES.has(route.name as string)) {
      // URL push triggers the page's route.query watcher → updateProductList()
      router.push({ query: { ...route.query, search: trimmed || undefined } });
    }

    showSuggestions.value = false;
  }

  function clearSearchQuery(): void {
    setSearchQuery('');
    suggestions.value = [];
    showSuggestions.value = false;
  }

  // Keep state in sync with URL (back/forward navigation, external link with ?search=)
  watch(
    () => route.query.search,
    (value) => {
      const urlQuery = (value as string) || '';
      if (searchQuery.value !== urlQuery) {
        searchQuery.value = urlQuery;
      }
    },
  );

  async function getRecentProductsForFallback(): Promise<Product[]> {
    const now = Date.now();
    if (
      recentProductsCache.value.length > 0
      && (now - recentProductsCacheTime.value) < RECENT_PRODUCTS_CACHE_TTL_MS
    ) {
      return recentProductsCache.value;
    }

    const res = await GqlGetProductsLite({ first: 200 });
    const nodes = (res?.products?.nodes || []) as Product[];
    recentProductsCache.value = nodes;
    recentProductsCacheTime.value = now;
    return nodes;
  }

  async function handleSearchInput(query: string): Promise<void> {
    const trimmed = query?.trim() || '';
    if (trimmed.length < 2) {
      suggestions.value = [];
      showSuggestions.value = false;
      return;
    }

    try {
      isLoadingSuggestions.value = true;

      const { products } = await GqlGetProductsForSearch({ search: trimmed, first: 6 });
      let searchResults = (products?.nodes ?? []) as Product[];

      // WP search can miss newly-added products — fall back to a recent-200 client-side match
      if (searchResults.length === 0) {
        const recentProducts = await getRecentProductsForFallback();
        searchResults = recentProducts
          .filter((product) => matchesSearchQuery(product, trimmed))
          .slice(0, 6);
      }

      suggestions.value = searchResults;
      showSuggestions.value = searchResults.length > 0;
    } catch (error) {
      console.error('Error searching products:', error);
      suggestions.value = [];
      showSuggestions.value = false;
    } finally {
      isLoadingSuggestions.value = false;
    }
  }

  function searchProducts(products: Product[]): Product[] {
    const search = getSearchQuery();
    if (!search) return products;

    return products.filter((product) => matchesSearchQuery(product, search));
  }

  const toggleSearch = (): void => {
    isShowingSearch.value = !isShowingSearch.value;
    if (!isShowingSearch.value) {
      showSuggestions.value = false;
    }
  };

  return {
    getSearchQuery,
    setSearchQuery,
    clearSearchQuery,
    searchProducts,
    handleSearchInput,
    isSearchActive,
    isShowingSearch,
    toggleSearch,
    suggestions,
    isLoadingSuggestions,
    showSuggestions,
  };
}
