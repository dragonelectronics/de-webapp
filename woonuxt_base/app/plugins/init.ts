export default defineNuxtPlugin(async (nuxtApp) => {
  if (!import.meta.env.SSR) {
    const { storeSettings } = useAppConfig();
    const { clearAllCookies, clearAllLocalStorage, getDomain } = useHelpers();
    const { isAuthInitialized } = useAuth();

    /**
     * Detects whether the current browser has any cookie that implies the user
     * was previously authenticated (a JWT issued by WPGraphQL JWT). The
     * `nuxt-graphql-client` module stores the token under `gql:<clientName>`,
     * so the presence of any `gql:` cookie is our signal. The
     * `woocommerce-session` cookie is intentionally NOT used here because guest
     * users also receive one.
     */
    const hadAuthCookie = (): boolean => {
      if (typeof document === 'undefined') return false;
      return document.cookie.split(';').some((c) => c.trim().startsWith('gql:'));
    };

    // Clean up stale root-domain gql:default cookies left over from the
    // non-www → www migration. Without this, the old cookie on the bare
    // domain keeps being sent alongside the www-scoped one, causing
    // "already logged in" errors on OAuth login.
    (() => {
      const rootDomain = window.location.hostname.replace(/^www\./, '');
      if (rootDomain !== window.location.hostname) {
        document.cookie = `gql:default=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${rootDomain}`;
        document.cookie = `gql:default=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${rootDomain}`;
      }
    })();

    const sessionToken = useCookie('woocommerce-session', { domain: getDomain(window.location.href) });
    if (sessionToken.value) useGqlHeaders({ 'woocommerce-session': `Session ${sessionToken.value}` });

    if (typeof window !== 'undefined' && (window as any).SmoothScroll) {
      new (window as any).SmoothScroll('a[href*="#"]', {
        easing: function (t: number) {
          return t < 0.5 
            ? 2 * t * t * t * t
            : 1 - Math.pow(-2 * t + 2, 4) / 2;
        },
        speed: 900,
        speedAsDuration: true,
        updateURL: false,
        offset: function (anchor: any, toggle: any) {
          const headerHeight = document.querySelector('header')?.offsetHeight || 0;
          return headerHeight + 20;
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

      // Generic safety-net for runtime GraphQL errors that surface AFTER init.
      // We don't try to enumerate every WP/JWT error string here — that approach
      // is brittle (any new error variant leaves stale cookies in place and
      // wedges the UI). Recovery on init is handled by the retry block below.
      useGqlError((err: any) => {
        const errorMessage = err?.gqlErrors?.[0]?.message;
        if (errorMessage) console.warn('GraphQL error detected:', errorMessage);
      });

      try {
        const hadAuth = hadAuthCookie();
        const success: boolean = await refreshCart();

        // If the first refresh failed AND we had an auth cookie present, assume
        // the credential is stale (JWT secret rotated, token expired, WP session
        // table changed across deploy, etc.) and recover by clearing local auth
        // data and retrying as a guest. This keeps the UI usable even if the
        // exact error string isn't one we recognise.
        if (!success && hadAuth) {
          console.warn('Initial cart refresh failed with auth cookie present — clearing stale credentials and retrying as guest.');
          clearAllCookies();
          clearAllLocalStorage();
          await refreshCart();
        }
      } catch (error) {
        console.error('Unexpected error during store initialisation:', error);
      } finally {
        // Always flip this flag, even on failure, so any UI gated on auth
        // bootstrap completion (e.g. the /my-account loader) will resolve.
        isAuthInitialized.value = true;
      }
    }

    const isDev = process.env.NODE_ENV === 'development';

    const pagesToInitializeRightAway = ['/checkout', '/my-account', '/order-summary'];
    const isPathThatRequiresInit = pagesToInitializeRightAway.some((page) => useRoute().path.includes(page));

    // Init immediately after OAuth login redirect so the user icon
    // switches to initials without waiting for a scroll/click.
    const route = useRoute();
    const justLoggedIn = route.query.auth === '1';
    if (justLoggedIn) {
      const url = new URL(window.location.href);
      url.searchParams.delete('auth');
      window.history.replaceState({}, '', url.toString());
    }

    const shouldInit = isDev || isPathThatRequiresInit || justLoggedIn || !storeSettings.initStoreOnUserActionToReduceServerLoad;

    if (shouldInit) {
      initStore();
    } else {
      eventsToFireOn.forEach((event) => {
        window.addEventListener(event, initStore, { once: true });
      });
    }
  }
});
