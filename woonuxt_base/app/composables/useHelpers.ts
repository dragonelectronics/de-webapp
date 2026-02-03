import pkg from '../../package.json';

// A collection of helper functions.
export function useHelpers() {
  const route = useRoute();
  const runtimeConfig = useRuntimeConfig();

  const isShowingMobileMenu = useState<boolean>('isShowingMobileMenu', () => false);
  const wooNuxtVersionInfo: string = pkg.version || '0.0.0';
  const productsPerPage: number = 12;

  // Default social media links (fallback if not in config)
  const defaultSocialLinks = [
    { provider: 'whatsapp', url: 'https://whatsapp.com/channel/0029VajHx7Y5K3zUufPRUW1u' },
    { provider: 'facebook', url: 'https://www.facebook.com/dragonelectronics/' },
    { provider: 'instagram', url: 'https://www.instagram.com/dragonelectronics/' },
    { provider: 'youtube', url: 'https://www.youtube.com/channel/UCAUu85Ly7gJCzPQwv2cyupw' },
    { provider: 'tiktok', url: 'https://www.tiktok.com/@dragonelectronics?is_from_webapp=1&sender_device=pc' },
    { provider: 'linkedin', url: 'https://www.linkedin.com/company/dragonelectronics' },
  ];

  // Handle woonuxt-settings module overriding with empty string
  const configSEO = runtimeConfig.public?.WOO_NUXT_SEO;
  const wooNuxtSEO = (Array.isArray(configSEO) && configSEO.length > 0) ? configSEO : defaultSocialLinks;

  const frontEndUrl = runtimeConfig.public?.FRONT_END_URL?.replace(/\/$/, '') || null;
  const isDev: boolean = process.env.NODE_ENV === 'development';
  const FALLBACK_IMG = '/images/placeholder.jpg';

  /**
   * Toggles the mobile menu.
   */
  function toggleMobileMenu(state: boolean | undefined = undefined): void {
    isShowingMobileMenu.value = state ?? !isShowingMobileMenu.value;
  }

  /**
   * Formats an array of variation objects by removing spaces and hyphens from the 'name' and 'value' properties.
   * @param {any[]} arr - The array of variation objects to format. Each object should have 'name' and 'value' properties.
   * @returns {any[]} The formatted array of variation objects.
   */
  const formatVariationArrays = (arr: any[]): any[] => arr.map((a) => ({ name: a.name.replace(/[-\s]/g, ''), value: a.value.replace(/[-\s]/g, '') }));

  /**
   * Determines if two arrays of variations are equal by comparing the formatted arrays.
   * @param {any[]} a1 - The first array of variations to compare.
   * @param {any[]} a2 - The second array of variations to compare.
   * @returns {boolean} True if the arrays are equal, false otherwise.
   */
  const arraysEqual = (a1: any[], a2: any[]): boolean => JSON.stringify(formatVariationArrays(a1)) === JSON.stringify(formatVariationArrays(a2));

  // Formats an array of variations by converting the name and value properties to lowercase.
  const formatArray = (arr: any[]): any[] => {
    return arr.map((v) => {
      let name = v.name.toLowerCase();
      name = name.startsWith('pa_') ? name.replace('pa_', '') : name;
      const value = v.value.toLowerCase();
      return { name, value };
    });
  };

  /**
   * Clears all cookies for the current domain only.
   * IMPORTANT: Only clears cookies accessible to the current origin to prevent
   * cross-subdomain cookie clearing (e.g., frontend clearing backend cookies).
   */
  function clearAllCookies(): void {
    const cookies = document.cookie.split(';');
    const currentHostname = window.location.hostname;
    
    for (const cookie of cookies) {
      const eqPos = cookie.indexOf('=');
      const name = eqPos > -1 ? cookie.substring(0, eqPos) : cookie;
      const cookieName = name.trim();
      
      // Only clear cookies for the current hostname (same-origin)
      // This prevents clearing cookies from other subdomains (e.g., backend)
      // Clear with various path combinations for the current domain only
      document.cookie = `${cookieName}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
      document.cookie = `${cookieName}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${currentHostname}`;
      
      // DO NOT clear with root domain (e.g., .dragonelectronics.net) as that would
      // affect all subdomains and cause session collisions between frontend and backend
    }
  }

  /**
   * Clear all local storage.
   */
  function clearAllLocalStorage(): void {
    localStorage.clear();
  }

  /**
   * Replaces a query parameter in a URL.Replace a query parameter in a URL
   * @param {string} param - The query parameter to replace.
   * @param {string} newval - The new value for the query parameter.
   * @param {string} search - The URL to search.
   * @returns {string} The updated URL.
   */
  function replaceQueryParam(param: string, newval: string, search: string): string {
    const regex = new RegExp('([?;&])' + param + '[^&;]*[;&]?');
    const query = search.replace(regex, '$1').replace(/&$/, '');
    return (query.length > 2 ? query + '&' : '?') + (newval ? param + '=' + newval : '');
  }

  /**
   * Removes a class from the body element.
   * @param {string} className - The class to remove.
   */
  function removeBodyClass(className: string): void {
    const body = document.querySelector('body');
    body?.classList.remove(className);
  }

  /**
   * Adds a class to the body element.
   * @param {string} className - The class to add.
   */
  function addBodyClass(className: string): void {
    const body = document.querySelector('body');
    body?.classList.add(className);
  }

  /**
   * Toggles a class on the body element.
   * @param {string} className - The class to toggle.
   */
  function toggleBodyClass(className: string): void {
    const body = document.querySelector('body');
    body?.classList.contains(className) ? body.classList.remove(className) : body?.classList.add(className);
  }

  /**
   * Checks for variation type of 'any' and returns an array of the indexes of those variations.
   * @param {Product} product - The product to check.
   * @returns {number[]} An array of the indexes of variations with a type of 'any'.
   */
  const checkForVariationTypeOfAny = (product: Product): number[] => {
    const numberOfVariation = product?.attributes?.nodes?.length ?? 0;
    let indexOfTypeAny = [] as number[];

    for (let index = 0; index < numberOfVariation; index++) {
      const tempArray = [] as string[];
      product?.variations?.nodes?.forEach((element) => {
        const value = element.attributes?.nodes[index]?.value;
        if (typeof value === 'string') tempArray.push(value);
      });

      if (!tempArray.some(Boolean)) indexOfTypeAny.push(index);
    }

    return indexOfTypeAny;
  };

  /**
   * Generates a product URL with hierarchical structure: parent-category/child-category/product-slug
   * @param {Product} product - The product object
   * @returns {string} The formatted product URL
   */
  function generateProductUrl(product: Product): string {
    const primaryCategory = product.productCategories?.nodes[0];
    const productSlug = product.slug;

    // If category has a parent, use parent/child/product structure
    if (primaryCategory?.parent?.node) {
      const parentSlug = primaryCategory.parent.node.slug;
      const childSlug = primaryCategory.slug;
      return `/${parentSlug}/${childSlug}/${productSlug}`;
    }

    // If no parent, use category/product structure
    const categorySlug = primaryCategory?.slug || 'uncategorized';
    return `/${categorySlug}/${productSlug}`;
  }

  /**
   * Generates a category URL with the new structure: category-slug
   * @param {string} categorySlug - The category slug
   * @returns {string} The formatted category URL
   */
  function generateCategoryUrl(categorySlug: string): string {
    return `/${categorySlug}`;
  }

  /**
   * Determines if the route query is empty.
   * @returns {boolean} True if the route query is empty, false otherwise.
   */
  const isQueryEmpty = computed<boolean>(() => Object.keys(route.query).length === 0);

  /**
   * Formats a date string.
   * @param {string} date - The date string to format.
   * @returns {string} The formatted date string.
   */
  const formatDate = (date?: string | null): string => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  /**
   * Formats a price string.
   * @param {string} price - The price string to format.
   * @returns {string} The formatted price string.
   */
  const formatPrice = (price: string): string => {
    const runtimeConfig = useRuntimeConfig();
    const currencySymbol = runtimeConfig?.public?.CURRENCY_SYMBOL || 'Rs';
    const numericPrice = parseFloat(price);
    return `${currencySymbol} ${numericPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  /**
   * Scrolls to the top of the page.
   */
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /**
   * Strips HTML tags from a string.
   * @param {string} str - The string to strip.
   * @returns {string} The stripped string.
   */
  const stripHtml = (str: string | null | undefined = ''): string => {
    return str === null ? '' : str.replace(/(<([^>]+)>)/gi, '');
  };

  /**
   * Debounces a function.
   * @param {Function}
   * @param {number} delay - The delay in milliseconds.
   * @returns {Function} The debounced function.
   */
  const debounce = (func: Function, delay: number = 100) => {
    let inDebounce: NodeJS.Timeout;
    return function (this: any, ...args: any[]) {
      clearTimeout(inDebounce);
      inDebounce = setTimeout(() => func.apply(this, args), delay);
    };
  };

  /**
   *  Logs a GraphQL error message. Only show logs in development or when the 'debug' query parameter is present.
   * @param error
   */
  const logGQLError = (error: any) => {
    if (!isDev && !route.query.debug) return;
    const errorMessage = error?.gqlErrors?.[0]?.message;
    if (errorMessage) {
      console.error(errorMessage);
    }
  };

  /**
   * Get domain from URL
   * @param {string} url - The URL to get the domain from.
   * @returns {string} The domain.
   */
  const getDomain = (url: string): string => {
    const match = url.match(/:\/\/(www[0-9]?\.)?(.[^/:]+)/i);
    if (match !== null && match.length > 2 && typeof match[2] === 'string' && match[2].length > 0) {
      return match[2];
    }
    return '';
  };

  return {
    isShowingMobileMenu,
    wooNuxtVersionInfo,
    productsPerPage,
    isQueryEmpty,
    wooNuxtSEO,
    frontEndUrl,
    isDev,
    FALLBACK_IMG,
    formatArray,
    arraysEqual,
    clearAllCookies,
    clearAllLocalStorage,
    replaceQueryParam,
    addBodyClass,
    removeBodyClass,
    toggleBodyClass,
    toggleMobileMenu,
    checkForVariationTypeOfAny,
    formatDate,
    formatPrice,
    scrollToTop,
    stripHtml,
    debounce,
    logGQLError,
    getDomain,
    generateProductUrl,
    generateCategoryUrl,
  };
}
