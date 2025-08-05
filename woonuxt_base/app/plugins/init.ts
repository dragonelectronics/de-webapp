export default defineNuxtPlugin(async (nuxtApp) => {
  const { setProducts } = useProducts();

  // Load all products globally for search functionality
  try {
    const { data } = await useAsyncGql('getProducts');
    const allProducts = data.value?.products?.nodes as Product[] || [];
    
    if (allProducts && Array.isArray(allProducts)) {
      setProducts(allProducts);
    } else {
      setProducts([]);
    }
  } catch (error) {
    console.error('Error loading products for search:', error);
    setProducts([]);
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
        const serverErrors = ['The iss do not match with this server', 'Invalid session token'];
        if (serverErrors.includes(err?.gqlErrors?.[0]?.message)) {
          clearAllCookies();
          clearAllLocalStorage();
          window.location.reload();
        }
      });

      if (!success) {
        clearAllCookies();
        clearAllLocalStorage();

        // Add a new cookie to prevent infinite reloads
        const reloadCount = useCookie('reloadCount');
        if (!reloadCount.value) {
          reloadCount.value = '1';
        } else {
          return;
        }

        // Log out the user
        const { logoutUser } = useAuth();
        await logoutUser();

        if (!reloadCount.value) window.location.reload();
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
