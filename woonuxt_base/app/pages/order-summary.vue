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
    } else {
      errorMessage.value = 'Could not find order';
    }
  } catch (err: any) {
    console.error('Error fetching order:', err);
    
    // For guest orders or authorization issues, show a fallback message
    if (err?.gqlErrors?.[0]?.message?.includes('Not authorized')) {
      // Set a flag to show guest order success page
      errorMessage.value = 'guest_success';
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
});
</script>

<template>
  <div
    class="w-full min-h-[600px] flex items-center p-4 text-gray-800 md:bg-white md:rounded-xl md:mx-auto md:shadow-lg md:my-24 md:mt-8 md:max-w-3xl md:p-16 flex-col">
    <LoadingIcon v-if="!isLoaded" class="flex-1" />
    <template v-else>
      <!-- Show guest order success page -->
      <div v-if="errorMessage === 'guest_success'" class="w-full text-center">
        <div class="mb-8">
          <Icon name="ion:checkmark-circle" size="80" class="text-green-500 mx-auto mb-6" />
          <h1 class="text-3xl font-bold mb-4 text-gray-800">{{ $t('messages.shop.orderReceived') }}</h1>
          <p class="text-lg text-gray-600 mb-6">Thank you for shopping with us! You will receive an email confirmation shortly.</p>
          <div class="bg-gray-50 rounded-lg p-4 mb-8 inline-block">
            <p class="text-sm text-gray-500">Order #{{ params.orderId }}</p>
          </div>
        </div>
        <div class="space-y-4">
          <NuxtLink
            to="/"
            class="inline-flex items-center justify-center gap-2 px-8 py-4 font-semibold text-white rounded-lg shadow-md bg-accent hover:bg-accent-dark transition-colors">
            <Icon name="ion:home-outline" />
            Continue Shopping
          </NuxtLink>
          <div class="text-sm text-gray-500">
            <p>Need help? <a href="/contact" class="text-accent hover:underline">Contact us</a></p>
          </div>
        </div>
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
          <div class="flex items-center justify-between w-full mb-2">
            <h1 class="text-xl font-semibold">{{ $t('messages.shop.orderReceived') }}</h1>
            <button
              v-if="orderIsNotCompleted"
              type="button"
              class="inline-flex items-center justify-center p-2 bg-white border rounded-md"
              title="Refresh order"
              aria-label="Refresh order"
              @click="refreshOrder">
              <Icon name="ion:refresh-outline" />
            </button>
          </div>
          <p>{{ $t('messages.shop.orderThanks') }}</p>
        </template>
        <hr class="my-8" />
        
        <div v-if="!isGuest" class="flex-1 w-full">
        <div class="flex items-start justify-between">
          <div class="w-[21%]">
            <div class="mb-2 text-xs text-gray-400 uppercase">{{ $t('messages.shop.order') }}</div>
            <div class="leading-none">#{{ order.orderNumber }}</div>
          </div>
          <div class="w-[21%]">
            <div class="mb-2 text-xs text-gray-400 uppercase">{{ $t('messages.general.date') }}</div>
            <div class="leading-none">{{ formatDate(order.date) }}</div>
          </div>
          <div class="w-[21%]">
            <div class="mb-2 text-xs text-gray-400 uppercase">{{ $t('messages.general.status') }}</div>
            <OrderStatusLabel v-if="order.status" :order="order" />
          </div>
          <div class="w-[21%]">
            <div class="mb-2 text-xs text-gray-400 uppercase">{{ $t('messages.general.paymentMethod') }}</div>
            <div class="leading-none">{{ order.paymentMethodTitle }}</div>
          </div>
        </div>

        <template v-if="order.lineItems">
          <hr class="my-8" />

          <div class="grid gap-2">
            <div v-for="item in order.lineItems.nodes" :key="item.id" class="border-b pb-4 mb-4 last:border-b-0 last:pb-0 last:mb-0">
              <div class="flex items-center justify-between gap-8">
                <NuxtLink v-if="item.product?.node" :to="`/product/${item.product.node.slug}`">
                  <NuxtImg
                    class="w-16 h-16 rounded-xl"
                    :src="item.variation?.node?.image?.sourceUrl || item.product.node?.image?.sourceUrl || '/images/placeholder.png'"
                    :alt="item.variation?.node?.image?.altText || item.product.node?.image?.altText || 'Product image'"
                    :title="item.variation?.node?.image?.title || item.product.node?.image?.title || 'Product image'"
                    width="64"
                    height="64"
                    loading="lazy" />
                </NuxtLink>
                <div class="flex-1 leading-tight">
                  {{ item.variation ? item.variation?.node?.name : item.product?.node.name! }}
                </div>
                <div class="text-sm text-gray-600">Qty. {{ item.quantity }}</div>
                <span class="text-sm font-semibold">{{ formatPrice(item.total!) }}</span>
              </div>
              
              <!-- Display accessories if any -->
              <div v-if="item.accessories && item.accessories.length > 0" class="mt-3 ml-20">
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
              <div v-if="item.installationFee" class="mt-3 ml-20">
                <div class="text-xs text-gray-500 mb-2">Services:</div>
                <div class="flex justify-between text-sm text-gray-600">
                  <span>+ {{ item.installationFee.name }}</span>
                  <span>Rs {{ item.installationFee.price.toLocaleString() }}</span>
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

        <div>
          <div class="flex justify-between">
            <span>{{ $t('messages.general.tax') }}</span>
            <span>{{ order.totalTax }}</span>
          </div>
          <hr class="my-8" />
          <div class="flex justify-between">
            <span class>{{ $t('messages.shop.total') }}</span>
            <span class="font-semibold">{{ order.total }}</span>
          </div>
        </div>
      </div>
      <!-- Removed duplicate error display section -->
      </div>
    </template>
  </div>
</template>
