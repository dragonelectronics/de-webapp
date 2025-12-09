export default defineNuxtPlugin(async (nuxtApp) => {
  // Pre-import dependencies to prevent cart button reloads
  if (!import.meta.env.SSR) {
    try {
      // Pre-import @vueuse/core to prevent optimization reloads
      await import('@vueuse/core');
      // Pre-import @stripe/stripe-js to prevent optimization reloads  
      await import('@stripe/stripe-js');
    } catch (error) {
      console.warn('Failed to pre-import dependencies:', error);
    }
  }

  if (!import.meta.env.SSR) {
    const { storeSettings } = useAppConfig();
    const { clearAllCookies, clearAllLocalStorage, getDomain } = useHelpers();
    
    // Helper function to refresh session token
    const refreshSessionToken = async () => {
      try {
        const { refreshCart } = useCart();
        const success = await refreshCart();
        if (success) {
          console.log('Session token refreshed successfully');
          return true;
        }
        return false;
      } catch (error) {
        console.warn('Failed to refresh session token:', error);
        return false;
      }
    };
    
    // Set initial session token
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

      useGqlError(async (err: any) => {
        const errorMessage = err?.gqlErrors?.[0]?.message;
        console.warn('GraphQL error detected:', errorMessage);
        
        // Handle JWT issuer mismatch - this is a configuration issue, not an auth failure
        // Don't clear cookies for this as the user just logged in successfully
        if (errorMessage?.includes('The iss do not match with this server')) {
          console.error('JWT issuer mismatch detected. This is a server configuration issue.');
          console.error('The token issuer does not match the allowed domains. Please check WordPress JWT issuer settings.');
          // Don't clear cookies - this is a config issue, not an auth failure
          return;
        }
        
        // Handle actual session token errors (invalid or expired tokens)
        const sessionErrors = ['Invalid session token', 'Session expired'];
        if (sessionErrors.some(error => errorMessage?.includes(error))) {
          console.log('Attempting to refresh session token...');
          
          // Try to refresh the session token
          const refreshSuccess = await refreshSessionToken();
          
          if (refreshSuccess) {
            console.log('Session token refreshed, retrying request...');
            // The request should be retried automatically by the GraphQL client
            return;
          } else {
            console.warn('Failed to refresh session token, clearing auth data');
            clearAllCookies();
            clearAllLocalStorage();
            // Don't reload immediately - let the user continue
            return;
          }
        }
        
        // Handle other critical errors that require a reload
        const criticalErrors = ['Server configuration error', 'Database connection failed'];
        if (criticalErrors.some(error => errorMessage?.includes(error))) {
          console.error('Critical error detected, reloading page:', errorMessage);
          clearAllCookies();
          clearAllLocalStorage();
          window.location.reload();
        }
      });

      if (!success) {
        console.warn('Cart initialization failed, attempting to refresh session...');
        
        // Try to refresh session token if cart initialization failed
        const refreshSuccess = await refreshSessionToken();
        
        if (!refreshSuccess) {
          console.warn('Session refresh failed, continuing without cart data');
          // Don't clear cookies here - let the error handler deal with it
          // The user can still use the site, just without cart data initially
        } else {
          console.log('Session refreshed, cart should work now');
        }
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
