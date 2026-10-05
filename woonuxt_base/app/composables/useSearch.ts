// `searchQuery` useState is the single reactive source for isSearchActive / searchProducts.
// The URL `?search=` param stays in sync with it (two-way) for shareable links and back/forward.
export const LISTING_ROUTE_NAMES = new Set([
  'product-category-page',
  'product-category-page-pager',
  'brand-page',
  'brand-page-pager',
  'search',
]);

const SEARCH_INDEX_CACHE_TTL_MS = 5 * 60 * 1000;
const SEARCH_AUTOCOMPLETE_LIMIT = 4;
const SEARCH_FULL_PRODUCT_BATCH_SIZE = 100;

function getProductMinPrice(product: Product): number {
  const raw = product.rawPrice;
  if (!raw) return Infinity;
  const prices = raw.split(',').map((p) => parseFloat(p)).filter((n) => !Number.isNaN(n));
  return prices.length ? Math.min(...prices) : Infinity;
}

function sortByLowestPrice(products: Product[]): Product[] {
  return [...products].sort((a, b) => getProductMinPrice(a) - getProductMinPrice(b));
}

function getSearchableText(product: Product): string {
  const parts: string[] = [];
  if (product.name) parts.push(product.name);
  if ((product as any).sku) parts.push((product as any).sku);

  const modelMeta = (product as any).metaData?.find(
    (m: { key: string; value: string }) => m.key === 'product_model',
  );
  if (modelMeta?.value) parts.push(modelMeta.value);

  return parts.join(' ').toLowerCase();
}

function tokenizeSearchQuery(query: string): string[] {
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0);
}

function matchesSearchQuery(product: Product, query: string): boolean {
  const tokens = tokenizeSearchQuery(query);
  if (!tokens.length) return false;

  const searchableText = getSearchableText(product);
  return tokens.every((token) => searchableText.includes(token));
}

function filterAndSortSearchResults(products: Product[], query: string): Product[] {
  return sortByLowestPrice(products.filter((product) => matchesSearchQuery(product, query)));
}

export function useSearching() {
  const route = useRoute();
  const router = useRouter();
  // Captured during setup: the paginated loops below keep calling Gql* after an await,
  // and SSR drops the implicit Nuxt instance past the first one.
  const nuxtApp = useNuxtApp();

  const isShowingSearch = useState<boolean>('isShowingSearch', () => false);
  const searchQuery = useState<string>('searchQuery', () => (route.query.search as string) || '');
  const suggestions = useState<Product[]>('searchSuggestions', () => []);
  const suggestionTotalCount = useState<number>('searchSuggestionTotalCount', () => 0);
  const isLoadingSuggestions = useState<boolean>('isLoadingSuggestions', () => false);
  const showSuggestions = useState<boolean>('showSuggestions', () => false);
  const searchIndex = useState<Product[]>('searchIndex', () => []);
  const searchIndexTime = useState<number>('searchIndexTime', () => 0);
  const isLoadingSearchIndex = useState<boolean>('isLoadingSearchIndex', () => false);

  const isSearchActive = computed<boolean>(() => !!searchQuery.value.trim());

  function getSearchQuery(): string {
    return searchQuery.value.trim();
  }

  function getSearchPageUrl(query: string): string {
    const trimmed = query.trim();
    return trimmed ? `/search?search=${encodeURIComponent(trimmed)}` : '/search';
  }

  function navigateToSearchPage(query: string): void {
    const trimmed = query.trim();
    if (!trimmed) return;
    showSuggestions.value = false;
    router.push({ path: '/search', query: { search: trimmed } });
  }

  function setSearchQuery(search: string): void {
    const trimmed = search.trim();
    searchQuery.value = trimmed;

    if (LISTING_ROUTE_NAMES.has(route.name as string)) {
      router.push({ path: route.path, query: { ...route.query, search: trimmed || undefined } });
    } else if (trimmed) {
      navigateToSearchPage(trimmed);
      return;
    }

    showSuggestions.value = false;
  }

  function clearSearchQuery(): void {
    setSearchQuery('');
    suggestions.value = [];
    suggestionTotalCount.value = 0;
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

  /** Title, SKU, model, price, slug, and category slugs — not full product payloads. */
  async function getSearchIndex(): Promise<Product[]> {
    const now = Date.now();
    if (
      searchIndex.value.length > 0
      && (now - searchIndexTime.value) < SEARCH_INDEX_CACHE_TTL_MS
    ) {
      return searchIndex.value;
    }

    if (isLoadingSearchIndex.value && searchIndex.value.length > 0) {
      return searchIndex.value;
    }

    isLoadingSearchIndex.value = true;

    try {
      const index: Product[] = [];
      const perPage = 100;
      let after: string | null = null;
      let hasNextPage = true;
      let safetyCounter = 0;
      const maxPages = 100;

      while (hasNextPage && safetyCounter < maxPages) {
        const res = await nuxtApp.runWithContext(() => GqlGetProductsSearchIndex({ first: perPage, after }));
        const pageNodes = (res?.products?.nodes || []) as Product[];
        index.push(...pageNodes);

        hasNextPage = !!res?.products?.pageInfo?.hasNextPage;
        after = res?.products?.pageInfo?.endCursor || null;
        safetyCounter++;
      }

      searchIndex.value = index;
      searchIndexTime.value = Date.now();
      return index;
    } catch (error) {
      console.error('Error loading search index:', error);
      return searchIndex.value;
    } finally {
      isLoadingSearchIndex.value = false;
    }
  }

  async function fetchFullProductsByIds(ids: number[]): Promise<Product[]> {
    if (!ids.length) return [];

    const allProducts: Product[] = [];

    for (let i = 0; i < ids.length; i += SEARCH_FULL_PRODUCT_BATCH_SIZE) {
      const batch = ids.slice(i, i + SEARCH_FULL_PRODUCT_BATCH_SIZE);
      const res = await nuxtApp.runWithContext(() => GqlGetProducts({ include: batch, first: batch.length }));
      allProducts.push(...((res?.products?.nodes || []) as Product[]));
    }

    const rank = new Map(ids.map((id, index) => [id, index]));
    return allProducts.sort(
      (a, b) => (rank.get(a.databaseId!) ?? 999) - (rank.get(b.databaseId!) ?? 999),
    );
  }

  /** Search results page: match on the light index, then fetch full cards only for hits. */
  async function loadSearchPageProducts(query: string): Promise<Product[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const index = await getSearchIndex();
    const matches = filterAndSortSearchResults(index, trimmed);
    const ids = matches
      .map((product) => product.databaseId)
      .filter((id): id is number => typeof id === 'number');

    return fetchFullProductsByIds(ids);
  }

  async function handleSearchInput(query: string): Promise<void> {
    const trimmed = query?.trim() || '';
    if (trimmed.length < 2) {
      suggestions.value = [];
      suggestionTotalCount.value = 0;
      showSuggestions.value = false;
      return;
    }

    try {
      isLoadingSuggestions.value = true;

      const index = await getSearchIndex();
      const searchResults = filterAndSortSearchResults(index, trimmed);

      suggestionTotalCount.value = searchResults.length;
      suggestions.value = searchResults.slice(0, SEARCH_AUTOCOMPLETE_LIMIT);
      showSuggestions.value = searchResults.length > 0;
    } catch (error) {
      console.error('Error searching products:', error);
      suggestions.value = [];
      suggestionTotalCount.value = 0;
      showSuggestions.value = false;
    } finally {
      isLoadingSuggestions.value = false;
    }
  }

  function searchProducts(products: Product[]): Product[] {
    const search = getSearchQuery();
    if (!search) return products;

    return filterAndSortSearchResults(products, search);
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
    getSearchIndex,
    loadSearchPageProducts,
    getSearchPageUrl,
    navigateToSearchPage,
    isSearchActive,
    isShowingSearch,
    toggleSearch,
    suggestions,
    suggestionTotalCount,
    isLoadingSuggestions,
    showSuggestions,
  };
}
