import { productMatchesApplianceSizeFilter, APPLIANCE_SIZE_FILTER_KEY } from '~/utils/appliance-size-filter';
import { LISTING_ROUTE_NAMES } from '~/composables/useSearch';

/**
 * @name useFiltering
 * @description A composable that handles the filtering of products. For reference this
 * is what the filter query looks like: ?filter=pa_color[green,blue],pa_size[md]
 */
export function useFiltering() {
  const route = useRoute();
  const router = useRouter();
  const runtimeConfig = useRuntimeConfig(); // Declare a variable for the runtime config and the filter and order functions
  const { updateProductList } = useProducts();

  const filterQuery = useState<string>('filter', () => '');
  const categoryTerms = useState<any[]>('categoryTerms', () => []);

  const isListingRoute = (): boolean => LISTING_ROUTE_NAMES.has(route.name as string);

  /**
   * Sync filter state from the URL only on listing routes.
   * Product pages drop ?filter= from the URL — clearing state there was wiping
   * the subcategory selection before Back restored the listing.
   */
  const syncFilterQueryFromRoute = (): void => {
    const fromRoute = route.query.filter as string | undefined;
    if (fromRoute) {
      filterQuery.value = fromRoute;
      return;
    }
    if (isListingRoute()) {
      filterQuery.value = '';
    }
  };

  /** URL wins on listing pages; retained filterQuery covers product → Back. */
  function getActiveFilterQuery(): string {
    if (isListingRoute()) {
      return (route.query.filter as string) || filterQuery.value || '';
    }
    const fromRoute = route.query.filter as string | undefined;
    if (fromRoute) return fromRoute;
    return filterQuery.value || '';
  }

  syncFilterQueryFromRoute();

  const hasRouteSyncWatcher = useState<boolean>('filterRouteSyncWatcher', () => false);

  if (!hasRouteSyncWatcher.value) {
    hasRouteSyncWatcher.value = true;

    watch(
      () => [route.name, route.path, route.query.filter] as const,
      () => {
        // Never treat "left listing → product" as a filter reset.
        if (!isListingRoute()) return;
        syncFilterQueryFromRoute();
        updateProductList();
      },
    );
  }

  /**
   * Set category terms for hierarchy resolution
   * @param {any[]} terms - Array of category terms with parent/child relationships
   */
  function setCategoryTerms(terms: any[]): void {
    categoryTerms.value = terms;
  }

  /**
   * Get all subcategory slugs for a given parent category
   * @param {string} parentSlug - The parent category slug
   * @returns {string[]} - Array of subcategory slugs
   */
  function getSubcategorySlugs(parentSlug: string): string[] {
    const parentCategory = categoryTerms.value.find(term => term.slug === parentSlug);
    if (!parentCategory?.children?.nodes) return [];
    
    return parentCategory.children.nodes.map((child: any) => child.slug);
  }

  /**
   * Check if a category is a subcategory of any selected parent
   * @param {string} categorySlug - The category slug to check
   * @param {string[]} selectedCategories - Array of selected category slugs
   * @returns {boolean} - True if it's a subcategory of a selected parent
   */
  function isSubcategoryOfSelected(categorySlug: string, selectedCategories: string[]): boolean {
    return categoryTerms.value.some(term => 
      selectedCategories.includes(term.slug) && 
      term.children?.nodes?.some((child: any) => child.slug === categorySlug)
    );
  }

  /**
   * Expand category filter to include subcategories, but prioritize specific selections
   * @param {string[]} selectedCategories - Array of selected category slugs
   * @returns {string[]} - Expanded array including subcategories
   */
  function expandCategoryFilter(selectedCategories: string[]): string[] {
    // Separate main categories from subcategories
    const mainCategories: string[] = [];
    const subcategories: string[] = [];
    
    selectedCategories.forEach(categorySlug => {
      const category = categoryTerms.value.find(term => term.slug === categorySlug);
      if (category?.parent?.node) {
        // This is a subcategory
        subcategories.push(categorySlug);
      } else {
        // This is a main category
        mainCategories.push(categorySlug);
      }
    });
    
    // Start with subcategories (most specific)
    const expandedCategories = [...subcategories];
    
    // For main categories, only expand them if none of their children are already selected
    mainCategories.forEach(categorySlug => {
      const subcategorySlugs = getSubcategorySlugs(categorySlug);
      const hasSelectedSubcategory = subcategorySlugs.some(subSlug => subcategories.includes(subSlug));
      
      if (!hasSelectedSubcategory) {
        expandedCategories.push(categorySlug, ...subcategorySlugs);
      }
    });
    
    return [...new Set(expandedCategories)]; // Remove duplicates
  }

  /**
   * Get the filter value from the url
   * @param {string} filterName
   * @returns {string[]} - An array of filter values
   * @example getFilter('pa_color') // ["green", "blue"]
   */
  function getFilter(filterName: string): string[] {
    const activeQuery = getActiveFilterQuery();
    return activeQuery?.split(`${filterName}[`)[1]?.split(']')[0]?.split(',') || [];
  }

  /**
   * Set the filter value in the url
   * @param {string}
   * @param {string[]}
   * @example Just like the example above, but in reverse. setFilter('pa_color', ['green', 'blue'])
   */
  function setFilter(filterName: string, filterValue: string[]) {
    const currentQuery = getActiveFilterQuery();
    let newFilterQuery = currentQuery || '';

    // If there are filters and filterName is not one of them, add the filter query
    if (!currentQuery?.includes(filterName)) {
      newFilterQuery = currentQuery ? `${currentQuery},${filterName}[${filterValue}]` : `${filterName}[${filterValue}]`;
    } else {
      // If filterValue is empty, remove the filter query
      newFilterQuery = !filterValue.length
        ? currentQuery.replace(`${filterName}[${getFilter(filterName)}]`, '')
        : currentQuery.replace(`${filterName}[${getFilter(filterName)}]`, `${filterName}[${filterValue}]`);
    }

    // remove the first or last comma
    newFilterQuery = newFilterQuery.replace(/^,/, '').replace(/,$/, '');

    // if there is 2 or more commas in a row, replace them with one
    newFilterQuery = newFilterQuery.replace(/,{2,}/g, ',');

    // Update the filter query
    filterQuery.value = newFilterQuery;

    router.push({ query: { ...route.query, filter: newFilterQuery } });

    // remove pagination from the url
    const path = route.path.includes('/page/') ? route.path.split('/page/')[0] : route.path;

    // if the filter query is empty, remove it from the url
    if (!newFilterQuery) {
      router.push({
        path,
        query: { ...route.query, filter: undefined },
      });
    } else {
      router.push({
        path,
        query: { ...route.query, filter: newFilterQuery },
      });
    }

    setTimeout(() => {
      updateProductList();
    }, 50);
  }

  /**
   * Reset the filter value in the url
   */
  function resetFilter(): void {
    const { scrollToTop } = useHelpers();
    filterQuery.value = '';
    router.push({ query: { ...route.query, filter: undefined } });

    setTimeout(() => {
      updateProductList();
      scrollToTop();
    }, 50);
  }

  /**
   * Check if there are any filters active
   * @returns {boolean}
   */
  const isFiltersActive = computed<boolean>(() => !!getActiveFilterQuery());

  /**
   * Filter the products based on the active filters
   * @param {Product[]} products - An array of all the products
   * @returns {Product[]} - An array of filtered products
   */
  function filterProducts(products: Product[]): Product[] {
    // Category filter with hierarchy support - calculate once
    const selectedCategories = getFilter('category') || []; // ["category-slug"]
    const expandedCategories = selectedCategories.length > 0 ? expandCategoryFilter(selectedCategories) : [];
    
    return products.filter((product) => {
      const categoryCondition = expandedCategories.length 
        ? product.productCategories?.nodes?.find((node) => expandedCategories.includes(node.slug as string)) 
        : true;

      // price filter
      const priceRange = getFilter('price') || []; // ["0", "100"]
      // Variable products returns an array of prices, so we need to find the highest price.
      const productPrice = product.rawPrice ? parseFloat([...product.rawPrice.split(',')].reduce((a, b) => String(Math.max(Number(a), Number(b))))) : 0;
      const priceCondition = priceRange.length
        ? productPrice >= parseFloat(priceRange[0] as string) && productPrice <= parseFloat(priceRange[1] as string)
        : true;

      // Star rating filter
      const starRating = getFilter('rating') || [];
      const ratingCondition = starRating.length ? (product?.averageRating || 0) >= parseFloat(starRating[0] as string) : true;

      // Product attribute filters
      const globalProductAttributes = runtimeConfig?.public?.GLOBAL_PRODUCT_ATTRIBUTES?.map((attribute: any) => attribute.slug) || [];
      const attributeCondition = globalProductAttributes
        .map((attribute: string) => {
          const attributeValues = getFilter(attribute) || [];
          if (!attributeValues.length) return true;
          return product.terms?.nodes?.find((node: any) => node.taxonomyName === attribute && attributeValues.includes(node.slug));
        })
        .every((condition: any) => condition);

      // Brand filter (from product_brand taxonomy with underscore)
      const selectedBrands = getFilter('brand') || [];
      const brandCondition = selectedBrands.length 
        ? product.terms?.nodes?.find((term: any) => 
            (term.taxonomyName === 'product_brand' || term.taxonomyName === '_product_brand') && 
            selectedBrands.includes(term.slug)
          )
        : true;

      // onSale filter
      const onSale = getFilter('sale');
      const saleItemsOnlyCondition = onSale.length ? product.onSale : true;

      // Cutout size for hob, oven, and kitchen hood only
      const sizeCondition = productMatchesApplianceSizeFilter(product, getFilter(APPLIANCE_SIZE_FILTER_KEY) || []);

      return ratingCondition && priceCondition && attributeCondition && categoryCondition && brandCondition && saleItemsOnlyCondition && sizeCondition;
    });
  }

  /**
   * Get currently selected categories
   * @returns {string[]} - Array of selected category slugs
   */
  function getSelectedCategories(): string[] {
    return getFilter('category') || [];
  }

  return {
    getFilter,
    setFilter,
    resetFilter,
    isFiltersActive,
    filterProducts,
    setCategoryTerms,
    getSelectedCategories,
    syncFilterQueryFromRoute,
  };
}
