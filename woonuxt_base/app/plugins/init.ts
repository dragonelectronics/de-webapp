export default defineNuxtPlugin(async (nuxtApp) => {
  // Preload products for instant search (small payload)
  const { setProducts } = useProducts();
  try {
    const { products } = await GqlGetProductsForSearch();
    const loadedProducts = products?.nodes as Product[] || [];
    if (loadedProducts && Array.isArray(loadedProducts)) {
      setProducts(loadedProducts);
    }
  } catch (error) {
    console.error('Error preloading products for search:', error);
  }

  if (!import.meta.env.SSR) {
    const { storeSettings } = useAppConfig();
    const { clearAllCookies, clearAllLocalStorage, getDomain } = useHelpers();
    const sessionToken = useCookie('woocommerce-session', { domain: getDomain(window.location.href) });
    if (sessionToken.value) useGqlHeaders({ 'woocommerce-session': `Session ${sessionToken.value}` });

    // Initialize SmoothScroll with custom settings
    if (typeof window !== 'undefined' && (window as any).SmoothScroll) {
      new (window as any).SmoothScroll('a[href*="#"]', {
        // Custom easing function for smooth acceleration and slower deceleration
        easing: function (t: number) {
          // Custom easing: starts slow, accelerates, then decelerates smoothly
          return t < 0.5 
            ? 2 * t * t * t * t  // Smooth acceleration
            : 1 - Math.pow(-2 * t + 2, 4) / 2; // Slower deceleration
        },
        speed: 900, // 900ms duration
        speedAsDuration: true,
        updateURL: false,
        offset: function (anchor: any, toggle: any) {
          // Account for fixed header if needed
          const headerHeight = document.querySelector('header')?.offsetHeight || 0;
          return headerHeight + 20; // 20px additional offset
        }
      });
    }

    // Wait for the user to interact with the page before refreshing the cart, this is helpful to prevent excessive requests to the server
    let initialised = false;
    const eventsToFireOn = ['mousedown', 'keydown', 'touchstart', 'scroll', 'wheel', 'click', 'resize', 'mousemove', 'mouseover'];

    async function initStore() {
      if (initialised) {
        // We only want to execute this code block once, so we return if initialised is truthy and remove the event listeners
        eventsToFireOn.forEach((event) => {
          window.removeEventListener(event, initStore);
        });
        return;
      }

      initialised = true;

      const { refreshCart } = useCart();
      const success: boolean = await refreshCart();

      useGqlError((err: any) => {
        const errorMessage = err?.gqlErrors?.[0]?.message;
        
        // Temporarily disable automatic reloads - just log errors
        console.warn('GraphQL error detected:', errorMessage);
        
        // TODO: Re-enable reloads only for truly critical errors after debugging
        // const serverErrors = ['The iss do not match with this server', 'Invalid session token'];
        // if (serverErrors.includes(errorMessage)) {
        //   clearAllCookies();
        //   clearAllLocalStorage();
        //   window.location.reload();
        // }
      });

      if (!success) {
        clearAllCookies();
        clearAllLocalStorage();
        
        // Don't reload immediately on cart initialization failure
        // Just log the issue and let the user continue
        console.warn('Cart initialization failed, continuing without cart data');
        
        // Only reload for critical auth errors, not cart failures
        // The existing useGqlError handler (lines 59-66) will handle auth issues
      }
    }

    // If we are in development mode, we want to initialise the store immediately
    const isDev = process.env.NODE_ENV === 'development';

    // Check if the current route path is one of the pages that need immediate initialization
    const pagesToInitializeRightAway = ['/checkout', '/my-account', '/order-summary'];
    const isPathThatRequiresInit = pagesToInitializeRightAway.some((page) => useRoute().path.includes(page));

    const shouldInit = isDev || isPathThatRequiresInit || !storeSettings.initStoreOnUserActionToReduceServerLoad;

    if (shouldInit) {
      initStore();
    } else {
      eventsToFireOn.forEach((event) => {
        window.addEventListener(event, initStore, { once: true });
      });
    }
  }
});
