// Example: ?search=shirt
export function useSearching() {
  const route = useRoute();
  const router = useRouter();

  const isShowingSearch = useState<boolean>('isShowingSearch', () => false);
  const searchQuery = useState<string>('searchQuery', () => '');
  const suggestions = useState<Product[]>('searchSuggestions', () => []);
  const isLoadingSuggestions = useState<boolean>('isLoadingSuggestions', () => false);
  const showSuggestions = useState<boolean>('showSuggestions', () => false);
  const isSearchActive = computed<boolean>(() => !!searchQuery.value);

  searchQuery.value = route.query.search as string;

  function getSearchQuery(): string {
    return route.query.search as string;
  }

  function setSearchQuery(search: string): void {
    const { updateProductList } = useProducts();
    searchQuery.value = search;
    router.push({ query: { ...route.query, search: search || undefined } });
    setTimeout(() => {
      updateProductList();
    }, 50);
    showSuggestions.value = false;
  }

  function clearSearchQuery(): void {
    setSearchQuery('');
    suggestions.value = [];
    showSuggestions.value = false;
  }

  // Simple search using existing products data
  async function handleSearchInput(query: string): Promise<void> {
    if (!query || query.length < 2) {
      suggestions.value = [];
      showSuggestions.value = false;
      return;
    }

    try {
      isLoadingSuggestions.value = true;
      
      // Get products from the existing products state
      const { allProducts } = useProducts();
      
      // Filter products based on query
      const searchResults = allProducts.filter((product: Product) => {
        const name = product.name?.toLowerCase();
        const description = product.description ? product.description.toLowerCase() : null;
        const shortDescription = product.shortDescription ? product.shortDescription.toLowerCase() : null;
        const searchTerm = query.toLowerCase();
        return name?.includes(searchTerm) || description?.includes(searchTerm) || shortDescription?.includes(searchTerm);
      }).slice(0, 6);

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
    return search
      ? products.filter((product: Product) => {
          const name = product.name?.toLowerCase();
          const description = product.description ? product.description.toLowerCase() : null;
          const shortDescription = product.shortDescription ? product.shortDescription.toLowerCase() : null;
          const query = search.toLowerCase();
          return name?.includes(query) || description?.includes(query) || shortDescription?.includes(query);
        })
      : products;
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
