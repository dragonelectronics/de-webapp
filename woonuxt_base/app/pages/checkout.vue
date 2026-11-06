<script setup lang="ts">
const { t } = useI18n();
const { query } = useRoute();
const { cart, isUpdatingCart, paymentGateways, refreshCart } = useCart();
const { customer, viewer } = useAuth();
const { orderInput, isProcessingOrder, processCheckout } = useCheckout();
const { isAirConditioner } = useProductExtensions();
const rcfPhone = ref('');
const rcfNic = ref('');
const isRCFValid = ref(false);
const locationPin = ref('');

// Ensure cart & payment gateways are loaded on checkout (handles client-side navigation)
onMounted(async () => {
  if (!paymentGateways.value?.nodes?.length) {
    await refreshCart();
  }

  const { trackInitiateCheckout } = useMetaPixel();
  const total = cart.value?.total ? String(cart.value.total).replace(/[^0-9.]/g, '') : undefined;
  const numItems = cart.value?.contents?.itemCount ?? undefined;
  trackInitiateCheckout(total, numItems);

  const { gtag } = useGtag();
  gtag('event', 'begin_checkout', {
    currency: 'MUR',
    value: total ? parseFloat(total) : 0,
    items: (cart.value?.contents?.nodes ?? []).map((node: any) => ({
      item_id: String(node.product?.node?.databaseId ?? ''),
      item_name: node.product?.node?.name ?? '',
      price: node.product?.node?.price ? parseFloat(String(node.product.node.price).replace(/[^0-9.]/g, '')) : 0,
      quantity: node.quantity ?? 1,
    })),
  });
});

const buttonText = ref(isProcessingOrder.value ? t('messages.general.processing') : t('messages.shop.checkoutButton'));
const hasAcceptedCheckoutTerms = ref(false);

const isCheckoutDisabled = computed(() => {
  const isRCFSelected = orderInput.value.paymentMethod?.id === 'rogers_capital';
  const rcfValidation = isRCFSelected ? isRCFValid.value : true;
  const termsAccepted = viewer.value ? true : hasAcceptedCheckoutTerms.value;

  return Boolean(
    isProcessingOrder.value || 
    isUpdatingCart.value || 
    !orderInput.value.paymentMethod?.id ||
    (customer.value?.billing?.email && isInvalidEmail.value) ||
    !rcfValidation ||
    !termsAccepted
  );
});

const isInvalidEmail = ref(false);
const isPaid = ref(false);

const isAllShopPickup = computed(() => {
  const items = cart.value?.contents?.nodes;
  if (!items?.length) return false;
  return items.every((item: any) =>
    item.product?.node?.metaData?.some((m: any) => m.key === '_shop_pickup' && m.value === 'yes')
  );
});

const hasAirconInCart = computed(() => {
  const items = cart.value?.contents?.nodes;
  if (!items?.length) return false;
  return items.some((item: any) => isAirConditioner(item.product?.node));
});

const hasShippingMethods = computed(() => {
  return Boolean(
    cart.value?.availableShippingMethods && 
    Array.isArray(cart.value.availableShippingMethods) && 
    cart.value.availableShippingMethods.length > 0
  );
});

// Filter payment gateways based on cart total
const filteredPaymentGateways = computed(() => {
  if (!paymentGateways.value?.nodes) return paymentGateways.value;
  
  const cartTotal = parseFloat(cart.value?.total?.replace(/[^\d.-]/g, '') || '0');
  
  // Only filter out Rogers Capital once we have a confirmed non-zero cart total below minimum.
  // When cartTotal is 0 the cart data may not be loaded yet — don't filter prematurely.
  const filteredNodes = paymentGateways.value.nodes.filter((gateway) => {
    if (gateway.id === 'rogers_capital' && cartTotal > 0 && cartTotal < 1000) {
      return false;
    }
    return true;
  });
  
  return {
    ...paymentGateways.value,
    nodes: filteredNodes
  };
});

const getShippingRates = computed(() => {
  if (!cart.value?.availableShippingMethods?.[0]?.rates) return [];
  return cart.value.availableShippingMethods[0].rates.filter((rate) => rate !== null);
});

onBeforeMount(async () => {
  if (query.cancel_order) window.close();
});

const payNow = async () => {
  try {
    buttonText.value = t('messages.general.processing');

    // Validate that payment method is selected
    if (!orderInput.value.paymentMethod?.id) {
      throw new Error('Please select a payment method');
    }

    const isRCFSelected = orderInput.value.paymentMethod.id === 'rogers_capital';

    // Rogers Capital Finance payment processing
    if (isRCFSelected) {
      if (!rcfNic.value || !rcfNic.value.trim()) {
        throw new Error('National ID (NIC) is required for Rogers Capital Finance');
      }

      if (!rcfPhone.value || rcfPhone.value.length !== 8) {
        throw new Error('Phone number is required for Rogers Capital Finance');
      }

      if (!isRCFValid.value) {
        throw new Error('Please complete all required Rogers Capital Finance fields');
      }

      const cleanPhone = rcfPhone.value.replace(/[^0-9]/g, '');
      // RCF reads NIC from allowed order meta keys (billing_id_number, nic, etc.) — not rcf_nic
      orderInput.value.metaData = orderInput.value.metaData.filter(
        meta =>
          meta.key !== 'rcf_phone' &&
          meta.key !== 'rcf_nic' &&
          meta.key !== 'billing_id_number'
      );

      orderInput.value.metaData.push({ key: 'rcf_phone', value: cleanPhone });
      orderInput.value.metaData.push({ key: 'billing_id_number', value: rcfNic.value.trim() });
      orderInput.value.metaData.push({ key: 'payment_type', value: 'rogers_capital' });
      
      // Set to not paid initially, RCF will handle payment completion
      isPaid.value = false;
      orderInput.value.transactionId = `rcf_${new Date().getTime()}`;
    } else {
      isPaid.value = false;
      orderInput.value.transactionId = new Date().getTime().toString();
    }

    if (locationPin.value.trim()) {
      orderInput.value.metaData = orderInput.value.metaData.filter(meta => meta.key !== 'location_pin');
      orderInput.value.metaData.push({ key: 'location_pin', value: locationPin.value.trim() });
    }

    await processCheckout(isPaid.value);
  } catch (error: any) {
    console.error('Checkout error:', error);
    
    // Reset button text
    buttonText.value = isProcessingOrder.value ? t('messages.general.processing') : t('messages.shop.checkoutButton');
    
    // Show user-friendly error message
    const errorMessage = error?.message || error?.gqlErrors?.[0]?.message || 'There was an error processing your order. Please try again.';
    alert(errorMessage);
  }
};

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;

const checkEmailOnBlur = (email?: string | null): void => {
  if (email) isInvalidEmail.value = !emailRegex.test(email);
};

const checkEmailOnInput = (email?: string | null): void => {
  if (email && isInvalidEmail.value) isInvalidEmail.value = !emailRegex.test(email);
};

useSeoMeta({
  title: () => t('messages.shop.checkout'),
  robots: 'noindex, nofollow',
});
</script>

<template>
  <div class="flex flex-col min-h-[600px]">
    <template v-if="cart && customer">
      <div v-if="cart.isEmpty" class="flex flex-col items-center justify-center flex-1 mb-12">
        <Icon name="ion:cart-outline" size="156" class="opacity-25 mb-5" />
        <h2 class="text-2xl font-bold mb-2">{{ $t('messages.shop.cartEmpty') }}</h2>
        <span class="text-gray-400 mb-4">{{ $t('messages.shop.addProductsInYourCart') }}</span>
        <NuxtLink
          to="/"
          class="flex items-center justify-center gap-3 p-2 px-3 mt-4 font-semibold text-center text-white rounded-lg shadow-md bg-accent hover:bg-accent-dark">
          {{ $t('messages.shop.browseOurProducts') }}
        </NuxtLink>
      </div>

      <form v-else class="container flex flex-wrap items-start gap-8 my-16 justify-evenly lg:gap-20" @submit.prevent="payNow">

        <div class="grid w-full max-w-2xl gap-8 checkout-form md:flex-1">
          <!-- Customer details -->
          <div v-if="!viewer && customer?.billing">
            <h2 class="w-full mb-2 text-2xl font-semibold leading-none">Contact Information</h2>
            <p class="mt-1 text-sm text-gray-500">Already have an account? <a href="/my-account" class="text-accent text-semibold">Log in</a>.</p>
            <div class="w-full mt-4">
              <label for="email">{{ $t('messages.billing.email') }}</label>
              <input
                v-model="customer.billing.email"
                placeholder="johndoe@email.com"
                autocomplete="email"
                type="email"
                name="email"
                :class="{ 'has-error': isInvalidEmail }"
                @blur="checkEmailOnBlur(customer.billing?.email)"
                @input="checkEmailOnInput(customer.billing?.email)"
                required />
              <Transition name="scale-y" mode="out-in">
                <div v-if="isInvalidEmail" class="mt-1 text-sm text-red-500">Invalid email address</div>
              </Transition>
            </div>
            <template v-if="orderInput.createAccount">
              <div class="w-full mt-4">
                <label for="username">{{ $t('messages.account.username') }}</label>
                <input v-model="orderInput.username" placeholder="johndoe" autocomplete="username" type="text" name="username" required />
              </div>
              <div class="w-full my-2" v-if="orderInput.createAccount">
                <label for="email">{{ $t('messages.account.password') }}</label>
                <PasswordInput id="password" class="my-2" v-model="orderInput.password" placeholder="••••••••••" :required="true" />
              </div>
            </template>
            <div v-if="!viewer" class="flex items-center gap-2 my-2">
              <label for="creat-account">Create an account?</label>
              <input id="creat-account" v-model="orderInput.createAccount" type="checkbox" name="creat-account" />
            </div>
          </div>

          <div v-if="customer?.billing">
            <h2 class="w-full mb-3 text-2xl font-semibold">{{ $t('messages.billing.billingDetails') }}</h2>
            <BillingDetails v-model="customer.billing" />
            <div class="mt-4">
              <LocationPin v-model="locationPin" />
            </div>
          </div>

          <!-- Shipping methods -->
          <div v-if="hasShippingMethods && cart?.availableShippingMethods?.[0]">
            <h3 class="mb-4 text-xl font-semibold">{{ t('messages.general.shippingSelect') }}</h3>
            <ShippingOptions 
              v-if="getShippingRates.length && cart?.chosenShippingMethods?.[0]"
              :options="getShippingRates" 
              :active-option="cart.chosenShippingMethods[0]" />
          </div>

          <!-- Pay methods -->
          <div v-if="filteredPaymentGateways?.nodes?.length" class="mt-2 col-span-full">
            <h2 class="mb-4 text-xl font-semibold">{{ t('messages.billing.paymentOptions') }}</h2>
            <PaymentOptions v-model="orderInput.paymentMethod" class="mb-4" :paymentGateways="filteredPaymentGateways" />
            <RogersCapitalPayment 
              v-if="cart?.total && orderInput.paymentMethod?.id"
              :selected-payment-method="orderInput.paymentMethod"
              :order-total="parseFloat(cart.total.replace(/[^\d.-]/g, '') || '0')"
              @update:phone="(value) => { rcfPhone = value; }"
              @update:nic="(value) => { rcfNic = value; }"
              @validation-change="(valid) => { isRCFValid = valid; }"
            />
          </div>

          <!-- Order note -->
          <div>
            <h2 class="mb-4 text-xl font-semibold">{{ $t('messages.shop.orderNote') }} ({{ $t('messages.general.optional') }})</h2>
            <textarea
              id="order-note"
              v-model="orderInput.customerNote"
              name="order-note"
              class="w-full min-h-[100px]"
              rows="4"
              :placeholder="$t('messages.shop.orderNotePlaceholder')"></textarea>
          </div>
        </div>

        <div class="flex flex-col gap-4 w-full md:max-w-md md:top-32 md:sticky self-start">
          <OrderSummary>
            <div v-if="isAllShopPickup" class="flex items-start gap-2 mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
              <Icon name="ion:storefront-outline" class="w-4 h-4 flex-shrink-0 mt-0.5" />
              <p><span class="font-medium text-gray-700">Shop Pickup Only</span> - We'll contact you when your order is ready for collection.</p>
            </div>
            <div
              v-if="hasAirconInCart"
              class="flex items-start gap-3 p-3 mt-4 bg-accent/10 border border-accent/20 rounded-lg text-sm text-accent">
              <Icon name="ion:warning-outline" class="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p>
                The DE Warranty does not cover any failure or damage resulting from improper installation or misuse of the Air Conditioner by a third-party installer.
                Contact our Customer Relationship Team on
                <span class="font-semibold">+230 5288-1888</span>
                for further clarification before purchasing.
              </p>
            </div>
            <label v-if="!viewer" class="flex items-start gap-2 mt-4 text-sm text-gray-600 cursor-pointer">
              <input v-model="hasAcceptedCheckoutTerms" type="checkbox" class="mt-0.5 shrink-0" />
              <span>
                {{ $t('messages.account.acceptLegalPrefix') }}
                <a href="/terms-and-conditions" target="_blank" rel="noopener" class="font-semibold text-primary hover:underline">{{ $t('messages.account.termsAndConditions') }}</a>.
              </span>
            </label>
            <button
              class="flex items-center justify-center w-full gap-3 p-3 mt-4 font-semibold text-center text-white rounded-lg shadow-md bg-accent hover:bg-accent-dark disabled:cursor-not-allowed disabled:bg-gray-400"
              :disabled="isCheckoutDisabled">
              {{ buttonText }}<LoadingIcon v-if="isProcessingOrder" color="#fff" size="18" />
            </button>
          </OrderSummary>

          <div class="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
            <Icon name="ion:warning-outline" class="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <p>
              If you want to invoice on a company name please WhatsApp a copy of your
              <span class="font-semibold">VAT Certificate</span> &amp;
              <span class="font-semibold">BRN Certificate</span> on +230 5288-1888.
            </p>
          </div>
        </div>
      </form>
    </template>
    <LoadingIcon v-else class="m-auto" />
  </div>
</template>

<style lang="postcss">
.checkout-form input[type='text'],
.checkout-form input[type='email'],
.checkout-form input[type='tel'],
.checkout-form input[type='password'],
.checkout-form textarea,
.checkout-form select {
  @apply bg-white border rounded-md outline-none border-gray-300 shadow-sm w-full py-2 px-4;
}

.checkout-form input.has-error,
.checkout-form textarea.has-error {
  @apply border-red-500;
}

.checkout-form label {
  @apply block text-sm font-medium mb-1;
}

</style>
