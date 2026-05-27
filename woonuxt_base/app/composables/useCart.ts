import type { AddToCartInput } from '#gql';

/**
 * @name useCart
 * @description A composable that handles the cart in local storage
 */
export function useCart() {
  const { storeSettings } = useAppConfig();

  const cart = useState<Cart | null>('cart', () => null);
  const isShowingCart = useState<boolean>('isShowingCart', () => false);
  const isUpdatingCart = useState<boolean>('isUpdatingCart', () => false);
  const isUpdatingCoupon = useState<boolean>('isUpdatingCoupon', () => false);
  const paymentGateways = useState<PaymentGateways | null>('paymentGateways', () => null);
  const { logGQLError, clearAllCookies } = useHelpers();

  /** Refesh the cart from the server
   * @returns {Promise<boolean>} - A promise that resolves
   * to true if the cart was successfully refreshed
   */
  async function refreshCart(): Promise<boolean> {
    try {
      const { cart, customer, viewer, paymentGateways, loginClients } = await GqlGetCart();
      const { updateCustomer, updateViewer, updateLoginClients } = useAuth();

      if (cart) updateCart(cart);
      if (customer) updateCustomer(customer);
      if (viewer) updateViewer(viewer);
      if (paymentGateways) updatePaymentGateways(paymentGateways);
      if (loginClients) updateLoginClients(loginClients.filter((client) => client !== null));

      return true; // Cart was successfully refreshed
    } catch (error: any) {
      logGQLError(error);
      
      // Only clear cookies for actual authentication errors, not configuration issues
      const errorMessage = error?.gqlErrors?.[0]?.message || '';
      const authErrors = ['Invalid session token', 'Session expired', 'Unauthorized'];
      const isAuthError = authErrors.some(authError => errorMessage?.includes(authError));
      
      // Don't clear cookies for issuer mismatch - that's a config issue
      if (isAuthError && !errorMessage?.includes('iss do not match')) {
        clearAllCookies();
      }
      
      resetInitialState();
      return false; // Cart was not successfully refreshed
    } finally {
      isUpdatingCart.value = false;
    }
  }

  function resetInitialState() {
    cart.value = null;
    paymentGateways.value = null;
  }

  function updateCart(payload?: Cart | null): void {
    cart.value = payload || null;
  }

  function updatePaymentGateways(payload: PaymentGateways): void {
    paymentGateways.value = payload;
  }

  // toggle the cart visibility
  function toggleCart(state: boolean | undefined = undefined): void {
    isShowingCart.value = state ?? !isShowingCart.value;
  }

  // add an item to the cart
  async function addToCart(input: AddToCartInput): Promise<void> {
    isUpdatingCart.value = true;

    try {
      const { addToCart } = await GqlAddToCart({ input });
      if (addToCart?.cart) {
        cart.value = addToCart.cart;

        // Fire Meta Pixel AddToCart — find the newly added item by productId
        const { trackAddToCart } = useMetaPixel();
        const addedItem = addToCart.cart.contents?.nodes?.find(
          (node) => node.product?.node?.databaseId === input.productId,
        );
        if (addedItem?.product?.node) {
          const node = addedItem.product.node as any;
          trackAddToCart({
            id: node.databaseId,
            name: node.name ?? '',
            price: node.price ? String(node.price).replace(/[^0-9.]/g, '') : undefined,
            quantity: input.quantity ?? 1,
          });

          const { gtag } = useGtag();
          gtag('event', 'add_to_cart', {
            currency: 'MUR',
            value: node.price ? parseFloat(String(node.price).replace(/[^0-9.]/g, '')) : 0,
            items: [{
              item_id: String(node.databaseId),
              item_name: node.name ?? '',
              price: node.price ? parseFloat(String(node.price).replace(/[^0-9.]/g, '')) : 0,
              quantity: input.quantity ?? 1,
            }],
          });
        }
      }
      // Auto open the cart when an item is added to the cart if the setting is enabled
      const { storeSettings } = useAppConfig() as any;
      if (storeSettings.autoOpenCart && !isShowingCart.value) toggleCart(true);
    } catch (error: any) {
      logGQLError(error);
    } finally {
      isUpdatingCart.value = false;
    }
  }

  // add an item to the cart with accessories, installation fee, and delivery fee
  async function addToCartWithAccessories(
    productId: number, 
    quantity: number, 
    accessories: Array<{name: string, price: number}> = [], 
    installationFee?: {name: string, price: number},
    deliveryFee?: {floor: string, price: number}
  ): Promise<void> {
    const input: any = {
      productId,
      quantity
    };

    // Only add accessories if there are any
    if (accessories && accessories.length > 0) {
      input.accessories = accessories;
    }

    // Only add installation fee if it exists
    if (installationFee) {
      input.installationFee = installationFee;
    }

    // Only add delivery fee if it exists
    if (deliveryFee) {
      input.deliveryFee = deliveryFee;
    }

    await addToCart(input);
  }

  // remove an item from the cart
  async function removeItem(key: string) {
    isUpdatingCart.value = true;
    const { updateItemQuantities } = await GqlUpDateCartQuantity({ key, quantity: 0 });
    updateCart(updateItemQuantities?.cart);
  }

  // update the quantity of an item in the cart
  async function updateItemQuantity(key: string, quantity: number): Promise<void> {
    isUpdatingCart.value = true;
    try {
      const { updateItemQuantities } = await GqlUpDateCartQuantity({ key, quantity });
      updateCart(updateItemQuantities?.cart);
    } catch (error: any) {
      logGQLError(error);
    }
  }

  // empty the cart
  async function emptyCart(): Promise<void> {
    try {
      isUpdatingCart.value = true;
      const { emptyCart } = await GqlEmptyCart();
      updateCart(emptyCart?.cart);
    } catch (error: any) {
      logGQLError(error);
    }
  }

  // Update shipping method
  async function updateShippingMethod(shippingMethods: string) {
    isUpdatingCart.value = true;
    const { updateShippingMethod } = await GqlChangeShippingMethod({ shippingMethods });
    updateCart(updateShippingMethod?.cart);
  }

  // Apply coupon
  async function applyCoupon(code: string): Promise<{ message: string | null }> {
    try {
      isUpdatingCoupon.value = true;
      const { applyCoupon } = await GqlApplyCoupon({ code });
      updateCart(applyCoupon?.cart);
      isUpdatingCoupon.value = false;
    } catch (error: any) {
      isUpdatingCoupon.value = false;
      logGQLError(error);
    }
    return { message: null };
  }

  // Remove coupon
  async function removeCoupon(code: string): Promise<void> {
    try {
      isUpdatingCart.value = true;
      const { removeCoupons } = await GqlRemoveCoupons({ codes: [code] });
      updateCart(removeCoupons?.cart);
    } catch (error) {
      logGQLError(error);
      isUpdatingCart.value = false;
    }
  }

  // Stop the loading spinner when the cart is updated
  watch(cart, (val) => {
    isUpdatingCart.value = false;
  });

  // Check if all products in the cart are virtual
  const allProductsAreVirtual = computed(() => {
    const nodes = cart.value?.contents?.nodes || [];
    return nodes.length === 0 ? false : nodes.every((node) => (node.product?.node as SimpleProduct)?.virtual === true);
  });

  // Check if the billing address is enabled
  const isBillingAddressEnabled = computed(() => ((storeSettings as any).hideBillingAddressForVirtualProducts ? !allProductsAreVirtual.value : true));

  return {
    cart,
    isShowingCart,
    isUpdatingCart,
    isUpdatingCoupon,
    paymentGateways,
    isBillingAddressEnabled,
    updateCart,
    refreshCart,
    toggleCart,
    addToCart,
    addToCartWithAccessories,
    removeItem,
    updateItemQuantity,
    emptyCart,
    updateShippingMethod,
    applyCoupon,
    removeCoupon,
  };
}
