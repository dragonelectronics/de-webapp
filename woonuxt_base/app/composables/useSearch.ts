// Example: ?search=shirt
export function useSearching() {
  const route = useRoute();
  const router = useRouter();

  const isShowingSearch = useState<boolean>('isShowingSearch', () => false);
  const searchQuery = useState<string>('searchQuery', () => (route.query.search as string) || '');
  const suggestions = useState<Product[]>('searchSuggestions', () => []);
  const isLoadingSuggestions = useState<boolean>('isLoadingSuggestions', () => false);
  const showSuggestions = useState<boolean>('showSuggestions', () => false);
  const isSearchActive = computed<boolean>(() => !!searchQuery.value);

  function getSearchQuery(): string {
    return route.query.search as string;
  }

  function setSearchQuery(search: string): void {
    const { updateProductList } = useProducts();
    searchQuery.value = search;

    // Only update query / product list if we're already on a listing page
    const isOnListingPage = route.path.startsWith('/products');

    if (isOnListingPage) {
      router.push({ query: { ...route.query, search: search || undefined } });
      setTimeout(() => {
        updateProductList();
      }, 50);
    }

    showSuggestions.value = false;
  }

  function clearSearchQuery(): void {
    setSearchQuery('');
    suggestions.value = [];
    showSuggestions.value = false;
  }

  async function handleSearchInput(query: string): Promise<void> {
    if (!query || query.length < 2) {
      suggestions.value = [];
      showSuggestions.value = false;
      return;
    }

    try {
      isLoadingSuggestions.value = true;

      const { products } = await GqlGetProductsForSearch({ search: query, first: 6 });
      const searchResults = products?.nodes ?? [];

      suggestions.value = searchResults as Product[];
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

    const query = search.toLowerCase();
    return products.filter((product: Product) => {
      if (product.name?.toLowerCase().includes(query)) return true;
      if ((product as any).sku?.toLowerCase().includes(query)) return true;

      // Check product_model custom meta field
      const modelMeta = (product as any).metaData?.find((m: { key: string; value: string }) => m.key === 'product_model');
      if (modelMeta?.value?.toLowerCase().includes(query)) return true;

      return false;
    });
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
    showSuggestions
  };
}
