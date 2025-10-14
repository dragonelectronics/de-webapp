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
    
    // Check if we're on a shop-related page
    const isOnShopPage = route.path.startsWith('/shop') || route.path.startsWith('/products');
    
    if (isOnShopPage) {
      // If already on shop page, just update query params
      router.push({ query: { ...route.query, search: search || undefined } });
      setTimeout(() => {
        updateProductList();
      }, 50);
    } else {
      // If not on shop page, redirect to shop page with search query
      router.push({ 
        path: '/shop', 
        query: { search: search || undefined } 
      });
    }
    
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
      
      const { products } = await GqlGetProductsForSearch({ search: query, first: 6 });
      const searchResults = products?.nodes || [];
      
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
          const query = search.toLowerCase();
          return name?.includes(query);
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
