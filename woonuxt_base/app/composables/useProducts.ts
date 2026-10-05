export function useProducts() {
  // Captured during setup: callers await before calling updateProductList (e.g. search.vue),
  // and SSR drops the implicit Nuxt instance past that await.
  const nuxtApp = useNuxtApp();
  const products = useState<Product[]>('products');
  const allProducts = useState<Product[]>('allProducts', () => []);

  function setProducts(newProducts: Product[]): void {
    if (!Array.isArray(newProducts)) throw new Error('Products must be an array.');
    products.value = [...newProducts];
    allProducts.value = JSON.parse(JSON.stringify(newProducts));
  }

  const updateProductList = async (): Promise<void> => {
    // These composables call useRoute()/useState(), which need the Nuxt instance.
    // They cannot be resolved eagerly in useProducts(): useSorting()/useFiltering()
    // call useProducts() themselves, which would recurse.
    nuxtApp.runWithContext(() => {
      const { scrollToTop } = useHelpers();
      const { isSortingActive, sortProducts } = useSorting();
      const { syncFilterQueryFromRoute, isFiltersActive, filterProducts } = useFiltering();
      const { isSearchActive, searchProducts } = useSearching();

      syncFilterQueryFromRoute();

      scrollToTop();

      try {
        let newProducts = [...allProducts.value];
        if (isFiltersActive.value) newProducts = filterProducts(newProducts);
        if (isSearchActive.value) newProducts = searchProducts(newProducts);
        newProducts = sortProducts(newProducts);

        products.value = newProducts;
      } catch (error) {
        console.error(error);
      }
    });
  };

  return { products, allProducts, setProducts, updateProductList };
}
