<script setup lang="ts">
import { OrderStatusEnum } from '#woo';

const { query, params, name } = useRoute();
const { customer } = useAuth();
const { formatDate, formatPrice } = useHelpers();
const { t } = useI18n();

const order = ref<Order | null>(null);
const fetchDelay = ref<boolean>(query.fetch_delay === 'true');
const delayLength = 2500;
const isLoaded = ref<boolean>(false);
const errorMessage = ref('');
const hasFiredPurchase = ref(false);

const isGuest = computed(() => !customer.value?.email);
const isSummaryPage = computed<boolean>(() => name === 'order-summary');
const isCheckoutPage = computed<boolean>(() => name === 'order-received');
const orderIsNotCompleted = computed<boolean>(() => order.value?.status !== OrderStatusEnum.COMPLETED);
const hasDiscount = computed<boolean>(() => !!parseFloat(order.value?.rawDiscountTotal || '0'));
const downloadableItems = computed(() => order.value?.downloadableItems?.nodes || []);

onBeforeMount(() => {
  /**
   * This is to close the child PayPal window we open on the checkout page.
   * It will fire off an event that redirects the parent window to the order summary page.
   */
  if (isCheckoutPage.value && (query.cancel_order || query.from_paypal || query.PayerID)) window.close();
});

onMounted(async () => {
  await getOrder();
  /**
   * WooCommerce sometimes takes a while to update the order status.
   * This is a workaround to fetch the order again after a delay.
   * The length of the delay might need to be adjusted depending on your server.
   */

  if (isCheckoutPage.value && fetchDelay.value && orderIsNotCompleted.value) {
    setTimeout(() => {
      getOrder();
    }, delayLength);
  }
});

async function getOrder() {
  try {
    // Check if we have an order key in the query parameters
    const orderKey = query.key as string;
    
    if (orderKey) {
      console.log('Attempting to get order with key:', orderKey);
    }
    
    const data = await GqlGetOrder({ id: params.orderId as string });
    if (data.order) {
      order.value = data.order;

      if (isCheckoutPage.value && !hasFiredPurchase.value) {
        hasFiredPurchase.value = true;
        const { gtag } = useGtag();
        gtag('event', 'purchase', {
          transaction_id: String(data.order.orderNumber ?? data.order.databaseId ?? params.orderId),
          currency: 'MUR',
          value: data.order.rawTotal ? parseFloat(String(data.order.rawTotal).replace(/[^0-9.]/g, '')) : 0,
          shipping: data.order.shippingTotal ? parseFloat(String(data.order.shippingTotal).replace(/[^0-9.]/g, '')) : 0,
          items: (data.order.lineItems?.nodes ?? []).map((item: any) => ({
            item_id: String(item.product?.node?.databaseId ?? ''),
            item_name: item.variation?.node?.name ?? item.product?.node?.name ?? '',
            price: item.total ? parseFloat(String(item.total).replace(/[^0-9.]/g, '')) / (item.quantity ?? 1) : 0,
            quantity: item.quantity ?? 1,
          })),
        });
      }
    } else {
      errorMessage.value = 'Could not find order';
    }
  } catch (err: any) {
    console.error('Error fetching order:', err);
    
    // For guest orders or authorization issues, show a fallback message
    if (err?.gqlErrors?.[0]?.message?.includes('Not authorized')) {
      errorMessage.value = 'guest_success';
      if (isCheckoutPage.value && !hasFiredPurchase.value) {
        hasFiredPurchase.value = true;
        const { gtag } = useGtag();
        gtag('event', 'purchase', {
          transaction_id: String(params.orderId),
          currency: 'MUR',
          value: 0,
          items: [],
        });
      }
    } else {
      errorMessage.value = err?.gqlErrors?.[0].message || 'Could not find order';
    }
  }
  isLoaded.value = true;
}

const refreshOrder = async () => {
  isLoaded.value = false;
  await getOrder();
};

useSeoMeta({
  title() {
    return isSummaryPage.value ? t('messages.shop.orderSummary') : t('messages.shop.orderReceived');
  },
  robots: 'noindex, nofollow',
});
</script>

<template>
  <div
    class="w-full min-h-[600px] flex items-center p-4 text-gray-800 md:bg-white md:rounded-xl md:mx-auto md:shadow-lg md:my-24 md:mt-8 md:max-w-3xl md:p-16 flex-col">
    <LoadingIcon v-if="!isLoaded" class="flex-1" />
    <template v-else>
      <!-- Show guest order success page -->
      <div v-if="errorMessage === 'guest_success'" class="w-full flex flex-col items-center text-center">
        <div class="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
          <Icon name="ion:checkmark-circle" size="56" class="text-green-500" />
        </div>
        <h1 class="text-2xl font-bold mb-1">Thank You for Your Purchase!</h1>
        <p class="text-gray-500 text-sm mb-6">Order #{{ params.orderId }}</p>
        <p class="text-sm text-gray-500 leading-relaxed max-w-md mb-6">
          Please check your e-mail for more details or WhatsApp our Customer Relationship Team on
          <span class="font-medium text-gray-700">5252-6721</span> |
          <span class="font-medium text-gray-700">5252-6712</span> |
          <span class="font-medium text-gray-700">5288-1888</span>
        </p>
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-2 px-8 py-3 font-semibold text-white rounded-lg bg-primary hover:brightness-110 transition-all">
          <Icon name="ion:bag-handle-outline" size="18" />
          Continue Shopping
        </NuxtLink>
      </div>
      
      <!-- Show actual error message -->
      <div v-else-if="errorMessage && errorMessage !== 'guest_success'" class="w-full text-center">
        <div class="mb-4">
          <Icon name="ion:alert-circle" size="64" class="text-red-500 mx-auto mb-4" />
          <h1 class="text-2xl font-semibold mb-2 text-red-600">Error</h1>
          <p class="text-gray-600 mb-4">{{ errorMessage }}</p>
        </div>
        <div class="mt-8">
          <NuxtLink
            to="/"
            class="inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold text-white rounded-lg shadow-md bg-accent hover:bg-accent-dark">
            <Icon name="ion:home-outline" />
            Go Home
          </NuxtLink>
        </div>
      </div>
      
      <div v-else-if="order" class="w-full">
        <template v-if="isSummaryPage">
          <div class="flex items-center gap-4">
            <NuxtLink
              to="/my-account?tab=orders"
              class="inline-flex items-center justify-center p-2 border rounded-md"
              title="Back to orders"
              aria-label="Back to orders">
              <Icon name="ion:chevron-back-outline" />
            </NuxtLink>
            <h1 class="text-xl font-semibold">{{ $t('messages.shop.orderSummary') }}</h1>
          </div>
        </template>
        <template v-else-if="isCheckoutPage">
          <div class="flex flex-col items-center text-center w-full mb-4">
            <div class="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <Icon name="ion:checkmark-circle" size="56" class="text-green-500" />
            </div>
            <h1 class="text-2xl font-bold mb-1">Thank You for Your Purchase!</h1>
            <p class="text-gray-500 text-sm">Order #{{ order.orderNumber }}</p>
          </div>
        </template>
        <div v-if="!isGuest" class="flex-1 w-full">
        <hr class="my-8" />
        <div class="grid grid-cols-1 gap-5 sm:gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div class="min-w-0">
            <div class="mb-2 text-xs text-gray-400 uppercase">{{ $t('messages.shop.order') }}</div>
            <div class="leading-none break-words">#{{ order.orderNumber }}</div>
          </div>
          <div class="min-w-0">
            <div class="mb-2 text-xs text-gray-400 uppercase">{{ $t('messages.general.date') }}</div>
            <div class="leading-none">{{ formatDate(order.date) }}</div>
          </div>
          <div class="min-w-0">
            <div class="mb-2 text-xs text-gray-400 uppercase">{{ $t('messages.general.status') }}</div>
            <OrderStatusLabel v-if="order.status" :order="order" />
          </div>
          <div class="min-w-0">
            <div class="mb-2 text-xs text-gray-400 uppercase">{{ $t('messages.general.paymentMethod') }}</div>
            <div class="leading-none break-words">{{ order.paymentMethodTitle }}</div>
          </div>
        </div>

        <template v-if="order.lineItems">
          <hr class="my-8" />

          <div class="grid gap-2">
            <div v-for="item in order.lineItems.nodes" :key="item.id" class="border-b pb-4 mb-4 last:border-b-0 last:pb-0 last:mb-0">
              <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div class="flex gap-3 min-w-0 sm:flex-1 sm:items-center">
                  <NuxtLink v-if="item.product?.node" :to="`/product/${item.product.node.slug}`" class="shrink-0">
                    <NuxtImg
                      class="w-16 h-16 rounded-xl"
                      :src="item.variation?.node?.image?.sourceUrl || item.product.node?.image?.sourceUrl || '/images/placeholder.png'"
                      :alt="item.variation?.node?.image?.altText || item.product.node?.image?.altText || 'Product image'"
                      :title="item.variation?.node?.image?.title || item.product.node?.image?.title || 'Product image'"
                      width="64"
                      height="64"
                      loading="lazy" />
                  </NuxtLink>
                  <div class="min-w-0 flex-1 leading-tight">
                    <div class="break-words">{{ item.variation ? item.variation?.node?.name : item.product?.node.name! }}</div>
                    <div v-if="item.product?.node?.sku" class="text-xs text-gray-500 uppercase font-medium mt-0.5">
                      Model {{ item.product.node.sku }}
                    </div>
                  </div>
                </div>
                <div class="flex shrink-0 items-center justify-between gap-4 pl-[4.75rem] sm:pl-0 sm:justify-end">
                  <div class="text-sm text-gray-600">Qty {{ item.quantity }}</div>
                  <span class="text-sm font-semibold tabular-nums">{{ formatPrice(item.total!) }}</span>
                </div>
              </div>
              
              <!-- Display accessories if any -->
              <div v-if="item.accessories && item.accessories.length > 0" class="mt-3 pl-[4.75rem] sm:ml-20 sm:pl-0">
                <div class="text-xs text-gray-500 mb-2">Accessories:</div>
                <div class="space-y-1">
                  <div 
                    v-for="accessory in item.accessories" 
                    :key="accessory.name"
                    class="flex justify-between text-sm text-gray-600"
                  >
                    <span>+ {{ accessory.name }}</span>
                    <span>Rs {{ accessory.price.toLocaleString() }}</span>
                  </div>
                </div>
              </div>
              
              <!-- Display installation fee if any -->
              <div v-if="item.installationFee" class="mt-3 pl-[4.75rem] sm:ml-20 sm:pl-0">
                <div class="text-xs text-gray-500 mb-2">Services:</div>
                <div class="flex justify-between text-sm text-gray-600">
                  <span>+ {{ item.installationFee.name }}</span>
                  <span>Rs {{ item.installationFee.price.toLocaleString() }}</span>
                </div>
              </div>

              <!-- Display delivery fee if any -->
              <div v-if="item.deliveryFee" class="mt-3 pl-[4.75rem] sm:ml-20 sm:pl-0">
                <div class="text-xs text-gray-500 mb-2">Delivery:</div>
                <div class="flex justify-between text-sm text-gray-600">
                  <span>+ {{ item.deliveryFee.floor }} Delivery</span>
                  <span>Rs {{ item.deliveryFee.price.toLocaleString() }}</span>
                </div>
              </div>
            </div>
          </div>
        </template>

        <hr class="my-8" />

        <div v-if="downloadableItems.length && !orderIsNotCompleted">
          <DownloadableItems :downloadableItems="downloadableItems" />
          <hr class="my-8" />
        </div>

        <div class="grid gap-2 text-sm text-gray-600">
          <div class="flex justify-between">
            <span>Subtotal</span>
            <span class="tabular-nums" v-html="order.subtotal" />
          </div>
          <div v-if="order.shippingTotal && parseFloat(order.shippingTotal.replace(/[^\d.-]/g, ''))" class="flex justify-between">
            <span>Delivery Fee</span>
            <span class="tabular-nums" v-html="order.shippingTotal" />
          </div>
          <div v-if="hasDiscount" class="flex justify-between text-green-600">
            <span>Discount</span>
            <span class="tabular-nums">-<span v-html="order.discountTotal" /></span>
          </div>
          <hr class="my-1" />
          <div class="flex justify-between text-base text-gray-800 font-semibold">
            <span>{{ $t('messages.shop.total') }} <span class="text-xs text-gray-400">(VAT incl.)</span></span>
            <span class="tabular-nums">{{ formatPrice(order.rawTotal!) }}</span>
          </div>
        </div>
      </div>

        <!-- Contact info & continue shopping (checkout page only) -->
        <template v-if="isCheckoutPage">
          <hr class="my-8" />
          <div class="flex flex-col items-center text-center gap-4">
            <p class="text-sm text-gray-500 leading-relaxed max-w-md">
              Please check your e-mail for more details or WhatsApp our Customer Relationship Team on
              <span class="font-medium text-gray-700">5252-6721</span> |
              <span class="font-medium text-gray-700">5252-6712</span> |
              <span class="font-medium text-gray-700">5288-1888</span>
            </p>
            <NuxtLink
              to="/"
              class="inline-flex items-center gap-2 px-8 py-3 font-semibold text-white rounded-lg bg-primary hover:brightness-110 transition-all">
              <Icon name="ion:bag-handle-outline" size="18" />
              Continue Shopping
            </NuxtLink>
          </div>
        </template>
      </div>
    </template>
  </div>
</template>
