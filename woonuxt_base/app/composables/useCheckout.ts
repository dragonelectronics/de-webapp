import type { CheckoutInput, CreateAccountInput, UpdateCustomerInput } from '#gql';

export function useCheckout() {
  const orderInput = useState<any>('orderInput', () => {
    return {
      customerNote: '',
      paymentMethod: { id: '', title: '' },
      shipToDifferentAddress: false,
      metaData: [{ key: 'order_via', value: 'WooNuxt' }],
      createAccount: false,
      username: '',
      password: '',
      transactionId: '',
    };
  });

  const isProcessingOrder = useState<boolean>('isProcessingOrder', () => false);

  // if Country or State are changed, calculate the shipping rates again
  async function updateShippingLocation() {
    const { customer, viewer } = useAuth();
    const { isUpdatingCart, refreshCart } = useCart();

    isUpdatingCart.value = true;

    try {
      if (!viewer?.value?.id) {
        throw new Error('Viewer ID is missing.');
      }

      const { updateCustomer } = await GqlUpdateCustomer({
        input: {
          id: viewer.value.id,
          shipping: orderInput.value.shipToDifferentAddress ? customer.value.shipping : customer.value.billing,
          billing: customer.value.billing,
        } as UpdateCustomerInput,
      });

      if (updateCustomer) await refreshCart();
    } catch (error) {
      console.error('Error updating shipping location:', error);
    } finally {
      isUpdatingCart.value = false;
    }
  }

  async function openPayPalWindow(redirectUrl: string): Promise<boolean> {
    return new Promise((resolve) => {
      const width = 750;
      const height = 750;
      const left = window.innerWidth / 2 - width / 2;
      const top = window.innerHeight / 2 - height / 2 + 80;
      const payPalWindow = window.open(redirectUrl, '', `width=${width},height=${height},top=${top},left=${left}`);
      const timer = setInterval(() => {
        if (payPalWindow && payPalWindow.closed) {
          clearInterval(timer);
          resolve(true);
        }
      }, 500);
    });
  }

  // Handle Rogers Capital redirect after order creation
  async function handleRogersCapitalRedirect(orderId: number): Promise<boolean> {
    try {
      const runtimeConfig = useRuntimeConfig();
      const backendUrl = runtimeConfig.public.WORDPRESS_URL as string;
      const response = await $fetch(`${backendUrl}/wp-json/wc/v3/rogers-capital/redirect/${orderId}`);
      
      if (response.success && response.redirect_url) {
        console.log('Redirecting to Rogers Capital Noula:', response.redirect_url);
        // Redirect to Rogers Capital Noula immediately
        window.location.href = response.redirect_url;
        return true;
      }
    } catch (error) {
      console.error('Rogers Capital redirect failed:', error);
    }
    return false;
  }

  const processCheckout = async (isPaid = false): Promise<any> => {
    const { customer, loginUser } = useAuth();
    const router = useRouter();
    const { replaceQueryParam } = useHelpers();
    const { cart, emptyCart, updateCart, paymentGateways } = useCart();

    isProcessingOrder.value = true;

    const { username, password, shipToDifferentAddress } = orderInput.value;
    const billing = customer.value?.billing;
    const shipping = shipToDifferentAddress ? customer.value?.shipping : billing;
    const shippingMethod = cart.value?.chosenShippingMethods;

    // Ensure billing email is always in sync with account email
    if (billing && !billing.email && customer.value?.email) {
      billing.email = customer.value.email;
    }

    try {
      // Validation before processing checkout
      if (!orderInput.value.paymentMethod?.id) {
        throw new Error('Payment method is required');
      }

      if (!billing?.email) {
        throw new Error('Billing email is required');
      }

      if (!billing?.firstName || !billing?.lastName) {
        throw new Error('Billing first name and last name are required');
      }

      if (!cart.value || cart.value.isEmpty) {
        throw new Error('Cart is empty - cannot proceed with checkout');
      }

      let checkoutPayload: CheckoutInput = {
        billing,
        shipping,
        shippingMethod,
        metaData: orderInput.value.metaData,
        paymentMethod: orderInput.value.paymentMethod.id,
        customerNote: orderInput.value.customerNote,
        shipToDifferentAddress,
        transactionId: orderInput.value.transactionId,
        isPaid,
      };
      
      // Create account
      if (orderInput.value.createAccount) {
        checkoutPayload.account = { username, password } as CreateAccountInput;
      } else {
        // Remove account from checkoutPayload if not creating account otherwise it will create an account anyway
        checkoutPayload.account = null;
      }

      const { checkout } = await GqlCheckout(checkoutPayload);

      // Login user if account was created during checkout
      if (orderInput.value.createAccount) {
        await loginUser({ username, password });
      }

      const orderId = checkout?.order?.databaseId;
      const orderKey = checkout?.order?.orderKey;
      const orderInputPaymentId = orderInput.value.paymentMethod.id;
      const isPayPal = orderInputPaymentId === 'paypal' || orderInputPaymentId === 'ppcp-gateway';
      const isRogersCapital = orderInputPaymentId === 'rogers_capital';

      // Check checkout result with enhanced logging
      console.log('Checkout result:', checkout?.result);
      console.log('Order ID:', orderId);
      console.log('Order Key:', orderKey);

      if (checkout?.result === 'success' && orderId) {
        const { trackPurchase } = useMetaPixel();
        const total = checkout?.order?.total ?? '0';
        const numItems = cart.value?.contents?.itemCount ?? undefined;
        trackPurchase(orderId, String(total).replace(/[^0-9.]/g, ''), numItems);

        const { gtag } = useGtag();
        gtag('event', 'purchase', {
          transaction_id: String(orderId),
          currency: 'MUR',
          value: parseFloat(String(total).replace(/[^0-9.]/g, '')) || 0,
          items: (cart.value?.contents?.nodes ?? []).map((node: any) => ({
            item_id: String(node.product?.node?.databaseId ?? ''),
            item_name: node.product?.node?.name ?? '',
            price: node.product?.node?.price ? parseFloat(String(node.product.node.price).replace(/[^0-9.]/g, '')) : 0,
            quantity: node.quantity ?? 1,
          })),
        });
      }
      
      if (checkout?.result !== 'success') {
        const errorMsg = `Checkout failed with result: ${checkout?.result}. Order ID: ${orderId}`;
        console.error(errorMsg);
        alert('There was an error processing your order. Please try again.');
        window.location.reload();
        return checkout;
      }

      // Rogers Capital redirect handling
      if (isRogersCapital && orderId) {
        console.log('Processing Rogers Capital payment for order:', orderId);
        const rcfPhone = orderInput.value.metaData.find(meta => meta.key === 'rcf_phone')?.value || '';
        console.log('Rogers Capital phone found:', rcfPhone);
        
        if (rcfPhone) {
          try {
            // Check for Rogers Capital redirect
            const redirected = await handleRogersCapitalRedirect(orderId);
            if (redirected) {
              return checkout; // Don't show confirmation if redirecting
            }
          } catch (error) {
            console.error('Rogers Capital redirect check failed:', error);
          }
          
          // Fallback to order confirmation if redirect fails
          router.push(`/checkout/order-received/${orderId}/?key=${orderKey}&payment_method=rogers_capital`);
          return checkout;
        } else {
          console.error('Rogers Capital phone number not found in metadata');
          alert('Rogers Capital phone number not found. Please try again.');
          return checkout;
        }
      }
      // PayPal redirect
      else if (checkout?.redirect && isPayPal) {
        const frontEndUrl = window.location.origin;
        let redirectUrl = checkout?.redirect ?? '';
        const payPalReturnUrl = `${frontEndUrl}/checkout/order-received/${orderId}/?key=${orderKey}&from_paypal=true`;
        const payPalCancelUrl = `${frontEndUrl}/checkout/?cancel_order=true&from_paypal=true`;

        redirectUrl = replaceQueryParam('return', payPalReturnUrl, redirectUrl);
        redirectUrl = replaceQueryParam('cancel_return', payPalCancelUrl, redirectUrl);
        redirectUrl = replaceQueryParam('bn', 'WooNuxt_Cart', redirectUrl);

        const isPayPalWindowClosed = await openPayPalWindow(redirectUrl);

        if (isPayPalWindowClosed) {
          router.push(`/checkout/order-received/${orderId}/?key=${orderKey}&fetch_delay=true`);
        }
      } else {
        router.push(`/checkout/order-received/${orderId}/?key=${orderKey}`);
      }

      isProcessingOrder.value = false;
      updateCart(null);
      emptyCart();
      
    } catch (error: any) {
      // Enhanced error logging
      console.error('Checkout error details:', {
        error,
        gqlErrors: error?.gqlErrors,
        message: error?.message,
        stack: error?.stack
      });

      const errorMessage = error?.gqlErrors?.[0]?.message || error?.message || 'Unknown error occurred during checkout';

      if (errorMessage?.includes('An account is already registered with your email address')) {
        alert('An account is already registered with your email address');
        return null;
      }

      // Show the actual error message instead of generic message
      alert(`Checkout Error: ${errorMessage}`);
      return null;
    } finally {
      isProcessingOrder.value = false;
    }
  };

  return {
    orderInput,
    isProcessingOrder,
    processCheckout,
    updateShippingLocation,
  };
}
