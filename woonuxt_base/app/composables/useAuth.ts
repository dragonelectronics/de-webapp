import type {
  RegisterCustomerInput,
  CreateAccountInput,
  ResetPasswordKeyMutationVariables,
  ResetPasswordEmailMutationVariables,
  LoginInput,
  LoginClientFragment,
} from '#gql';

export const useAuth = () => {
  const { refreshCart } = useCart();
  const { logGQLError, clearAllCookies } = useHelpers();
  const router = useRouter();

  const customer = useState<Customer>('customer', () => ({ billing: {}, shipping: {} }));
  const viewer = useState<Viewer | null>('viewer', () => null);
  const isPending = useState<boolean>('isPending', () => false);
  // Tracks whether the initial auth/cart bootstrap has finished (success OR failure).
  // UI loaders should depend on this rather than on data presence, so a stale-cookie
  // failure on init doesn't leave the loader spinning forever.
  const isAuthInitialized = useState<boolean>('isAuthInitialized', () => false);
  const orders = useState<Order[] | null>('orders', () => null);
  const downloads = useState<DownloadableItem[] | null>('downloads', () => null);
  const loginClients = useState<LoginClient[] | null>('loginClients', () => null);

  // Log in the user
  const loginUser = async (credentials: CreateAccountInput): Promise<{ success: boolean; error: any }> => {
    isPending.value = true;

    try {
      const { login } = await GqlLogin(credentials);

      // Check if login actually succeeded
      if (!login?.user || !login?.authToken) {
        isPending.value = false;
        return {
          success: false,
          error: 'Login failed: Invalid response from server.',
        };
      }

      useGqlToken(login.authToken);

      const sessionToken = login?.sessionToken || login?.customer?.sessionToken;
      if (sessionToken) {
        useGqlHeaders({ 'woocommerce-session': `Session ${sessionToken}` });
        const wooSessionCookie = useCookie('woocommerce-session');
        wooSessionCookie.value = sessionToken;
      }

      // Small delay to ensure token is set before next request
      await new Promise(resolve => setTimeout(resolve, 500));

      // Refresh cart and check if it succeeded
      const cartRefreshed = await refreshCart();

      // Check if viewer was actually set (meaning auth worked)
      if (!cartRefreshed || viewer.value === null) {
        isPending.value = false;
        return {
          success: false,
          error: 'Login succeeded but could not load your account. Please try again.',
        };
      }

      // Backfill billing email for existing users who don't have it set
      if (customer.value?.email && !customer.value.billing?.email) {
        // Update local state immediately so current session works
        if (customer.value.billing) customer.value.billing.email = customer.value.email;
        // Persist to DB so future sessions don't need the backfill
        try {
          await GqlUpdateCustomer({ input: { id: viewer.value.id, billing: { email: customer.value.email } } });
        } catch {
          // Non-fatal — local state is already fixed for this session
        }
      }

      isPending.value = false;
      return {
        success: true,
        error: null,
      };
    } catch (error: any) {
      logGQLError(error);
      isPending.value = false;

      return {
        success: false,
        error: error?.gqlErrors?.[0]?.message,
      };
    }
  };

  const loginWithProvider = async (state: string, code: string, provider: any): Promise<{ success: boolean; error: any }> => {
    isPending.value = true;

    try {
      // Clear any stale auth token AND session header before the OAuth mutation —
      // WordPress rejects loginWithProvider with "You are already logged in" if
      // a Bearer token or an authenticated WooCommerce session is present.
      useGqlToken(null);
      useGqlHeaders({ 'woocommerce-session': '' });

      const input: LoginInput = { oauthResponse: { state, code }, provider };
      const response = await GqlLoginWithProvider({ input });
      
      if (!response.login?.authToken) {
        return {
          success: false,
          error: 'Login failed: No authentication token received from server.',
        };
      }

      console.log('[OAuth Debug] authToken received:', !!response.login.authToken);
      console.log('[OAuth Debug] sessionToken:', response.login?.sessionToken ? 'yes' : 'no');
      console.log('[OAuth Debug] customer.sessionToken:', response.login?.customer?.sessionToken ? 'yes' : 'no');
      console.log('[OAuth Debug] login response:', JSON.stringify(response.login, null, 2));

      useGqlToken(response.login.authToken);

      // Set WooCommerce session token if available (same as normal login)
      // This is required for WooCommerce to identify the user
      const sessionToken = response.login?.sessionToken || response.login?.customer?.sessionToken;
      if (sessionToken) {
        useGqlHeaders({ 'woocommerce-session': `Session ${sessionToken}` });
        const newToken = useCookie('woocommerce-session');
        newToken.value = sessionToken;
      }

      // Small delay to ensure tokens are set before next request
      await new Promise(resolve => setTimeout(resolve, 500));

      // Refresh cart and check if it succeeded
      const cartRefreshed = await refreshCart();
      console.log('[OAuth Debug] cartRefreshed:', cartRefreshed, 'viewer:', viewer.value, 'customer:', customer.value?.databaseId);

      // Check if viewer was actually set (meaning auth worked)
      if (!cartRefreshed || viewer.value === null) {
        return {
          success: false,
          error: 'Login succeeded but could not load your account. Please try again.',
        };
      }

      // Backfill billing email for OAuth users who don't have it set
      if (customer.value?.email && !customer.value.billing?.email) {
        if (customer.value.billing) customer.value.billing.email = customer.value.email;
        try {
          await GqlUpdateCustomer({ input: { id: viewer.value.id, billing: { email: customer.value.email } } });
        } catch {
          // Non-fatal — local state is already fixed for this session
        }
      }

      return {
        success: true,
        error: null,
      };
    } catch (error: any) {
      logGQLError(error);
      console.error('OAuth login error:', error);

      return {
        success: false,
        error: error?.gqlErrors?.[0]?.message || 'An unexpected error occurred during login.',
      };
    } finally {
      isPending.value = false;
    }
  };

  // Log out the user
  const logoutUser = async (): Promise<{ success: boolean; error: any }> => {
    isPending.value = true;
    try {
      // Call the logout mutation to clear the session on the backend
      await GqlLogout();

      // Clear local state and cookies
      clearAllCookies();
      customer.value = { billing: {}, shipping: {} };
      updateViewer(null);

      // Refresh cart to get guest cart
      await refreshCart();

      return { success: true, error: null };
    } catch (error: any) {
      logGQLError(error);
      return { success: false, error };
    } finally {
      isPending.value = false;
      if (router.currentRoute.value.path === '/my-account' && viewer.value === null) {
        router.push('/my-account');
      } else {
        router.push('/');
      }
    }
  };

  const registerUser = async (userInfo: RegisterCustomerInput): Promise<{ success: boolean; error: any }> => {
    isPending.value = true;
    try {
      await GqlRegisterCustomer({ input: userInfo });
      isPending.value = false;
      return { success: true, error: null };
    } catch (error: any) {
      logGQLError(error);
      const gqlError = error?.gqlErrors?.[0];
      isPending.value = false;
      return { success: false, error: gqlError?.message };
    }
  };

  // Update the user state
  const updateCustomer = (payload: Customer): void => {
    const sessionToken = payload?.sessionToken;
    if (sessionToken) {
      useGqlHeaders({ 'woocommerce-session': `Session ${sessionToken}` });
      const newToken = useCookie('woocommerce-session');
      newToken.value = sessionToken;
    }
    customer.value = payload;
    isPending.value = false;
  };

  const updateViewer = (payload: Viewer | null): void => {
    viewer.value = payload;
    isPending.value = false;
  };

  const sendResetPasswordEmail = async ({ username }: ResetPasswordEmailMutationVariables): Promise<{ success: boolean; error: any }> => {
    try {
      isPending.value = true;
      const { sendPasswordResetEmail } = await GqlResetPasswordEmail({ username });
      if (sendPasswordResetEmail?.success) {
        isPending.value = false;
        return { success: true, error: null };
      }
      return { success: false, error: 'There was an error sending the reset password email. Please try again later.' };
    } catch (error: any) {
      logGQLError(error);
      isPending.value = false;
      const gqlError = error?.gqlErrors?.[0];
      return { success: false, error: gqlError?.message };
    }
  };

  const resetPasswordWithKey = async ({ key, login, password }: ResetPasswordKeyMutationVariables): Promise<{ success: boolean; error: any }> => {
    try {
      isPending.value = true;
      const { resetUserPassword } = await GqlResetPasswordKey({ key, login, password });
      const wasPasswordReset = Boolean(resetUserPassword?.user?.id);
      if (wasPasswordReset) {
        isPending.value = false;
        return { success: true, error: null };
      }
      return { success: false, error: 'There was an error resetting the password. Please try again later.' };
    } catch (error: any) {
      isPending.value = false;
      const gqlError = error?.gqlErrors?.[0];
      return { success: false, error: gqlError?.message };
    }
  };

  const getOrders = async (): Promise<{ success: boolean; error: any }> => {
    try {
      const { customer } = await GqlGetOrders();
      if (customer) {
        orders.value = customer.orders?.nodes ?? [];
        return { success: true, error: null };
      }
      return { success: false, error: 'There was an error getting your orders. Please try again later.' };
    } catch (error: any) {
      logGQLError(error);
      const gqlError = error?.gqlErrors?.[0];
      return { success: false, error: gqlError?.message };
    }
  };

  const getDownloads = async (): Promise<{ success: boolean; error: any }> => {
    try {
      const { customer } = await GqlGetDownloads();
      if (customer) {
        downloads.value = customer.downloadableItems?.nodes ?? [];
        return { success: true, error: null };
      }
      return { success: false, error: 'There was an error getting your downloads. Please try again later.' };
    } catch (error: any) {
      logGQLError(error);
      const gqlError = error?.gqlErrors?.[0];
      return { success: false, error: gqlError?.message };
    }
  };

  const updateLoginClients = (payload: LoginClient[]): void => {
    loginClients.value = payload;
  };

  const avatar = computed(() => viewer.value?.avatar?.url ?? null);
  const wishlistLink = computed<string>(() => (viewer.value ? '/my-account?tab=wishlist' : '/wishlist'));

  return {
    viewer,
    customer,
    isPending,
    isAuthInitialized,
    orders,
    downloads,
    avatar,
    wishlistLink,
    loginUser,
    loginClients,
    loginWithProvider,
    updateCustomer,
    updateViewer,
    logoutUser,
    registerUser,
    sendResetPasswordEmail,
    resetPasswordWithKey,
    getOrders,
    getDownloads,
    updateLoginClients,
  };
};