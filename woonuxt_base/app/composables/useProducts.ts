let allProducts = [] as Product[];
let productsLoaded = false;

export function useProducts() {
  // Declare the state variables and the setter functions
  const products = useState<Product[]>('products');

  /**
   * Sets the products state variable and the allProducts variable.
   * @param {Product[]} newProducts - The new products to set.
   */
  function setProducts(newProducts: Product[]): void {
    if (!Array.isArray(newProducts)) throw new Error('Products must be an array.');
    products.value = [...newProducts];
    allProducts = JSON.parse(JSON.stringify(newProducts));
    productsLoaded = true;
  }

  /**
   * Lazy load products for search (lightweight query with only name, image, price)
   * Much faster than loading full product data - only loads what's needed for search
   */
  async function ensureProductsLoaded(): Promise<void> {
    if (productsLoaded && allProducts.length > 0) return;
    
    try {
      // Use lightweight search query instead of full product query
      const { products } = await GqlGetProductsForSearch();
      const loadedProducts = products?.nodes as Product[] || [];
      
      if (loadedProducts && Array.isArray(loadedProducts)) {
        setProducts(loadedProducts);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error lazy loading products for search:', error);
      setProducts([]);
    }
  }

  const updateProductList = async (): Promise<void> => {
    const { scrollToTop } = useHelpers();
    const { isSortingActive, sortProducts } = useSorting();
    const { isFiltersActive, filterProducts } = useFiltering();
    const { isSearchActive, searchProducts } = useSearching();

    // Ensure products are loaded before filtering/searching
    await ensureProductsLoaded();

    // scroll to top of page
    scrollToTop();

    // return all products if no filters are active
    if (!isFiltersActive.value && !isSearchActive.value && !isSortingActive.value) {
      products.value = allProducts;
      return;
    }

    // otherwise, apply filter, search and sorting in that order
    try {
      let newProducts = [...allProducts];
      if (isFiltersActive.value) newProducts = filterProducts(newProducts);
      if (isSearchActive.value) newProducts = searchProducts(newProducts);
      if (isSortingActive.value) newProducts = sortProducts(newProducts);

      products.value = newProducts;
    } catch (error) {
      console.error(error);
    }
  };

  return { products, allProducts, setProducts, updateProductList, ensureProductsLoaded };
}
