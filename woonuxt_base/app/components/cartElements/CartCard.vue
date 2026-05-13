<script setup>
const { updateItemQuantity } = useCart();
const { addToWishlist } = useWishlist();
const { FALLBACK_IMG, generateProductUrl } = useHelpers();
const { storeSettings } = useAppConfig();

const { item } = defineProps({
  item: { type: Object, required: true },
});

const productType = computed(() => (item.variation ? item.variation?.node : item.product?.node));
const productSlug = computed(() => generateProductUrl(item.product.node));
const isLowStock = computed(() => (productType.value.stockQuantity ? productType.value.lowStockAmount >= productType.value.stockQuantity : false));
const imgScr = computed(() => productType.value.image?.cartSourceUrl || productType.value.image?.sourceUrl || item.product.image?.sourceUrl || FALLBACK_IMG);
const regularPrice = computed(() => parseFloat(productType.value.rawRegularPrice));
const salePrice = computed(() => parseFloat(productType.value.rawSalePrice));
const salePercentage = computed(() => Math.round(((regularPrice.value - salePrice.value) / regularPrice.value) * 100) + '%');

const removeItem = () => {
  updateItemQuantity(item.key, 0);
};

const moveToWishList = () => {
  addToWishlist(item.product.node);
  removeItem();
};
</script>

<template>
  <li class="list-none shrink-0">
  <SwipeCard @remove="removeItem">
    <div v-if="productType" class="flex items-center gap-3 group">
      <NuxtLink :to="productSlug">
        <NuxtImg
          width="64"
          height="64"
          class="w-16 h-16 rounded-md skeleton"
          :src="imgScr"
          :alt="productType.image?.altText || productType.name"
          :title="productType.image?.title || productType.name"
          loading="lazy" />
      </NuxtLink>
      <div class="flex-1">
        <div class="flex gap-x-2 gap-y-1 flex-wrap items-center">
          <NuxtLink class="leading-tight" :to="productSlug">{{ productType.name }}</NuxtLink>
          <span v-if="productType.salePrice" class="text-[10px] border-green-200 leading-none bg-green-100 inline-block p-0.5 rounded text-green-600 border">
            Save {{ salePercentage }}
          </span>
          <span v-if="isLowStock" class="text-[10px] border-yellow-200 leading-none bg-yellow-100 inline-block p-0.5 rounded text-orange-500 border">
            Low Stock
          </span>
        </div>
        <ProductPrice class="mt-1 text-xs" :sale-price="productType.salePrice" :regular-price="productType.regularPrice" />
      </div>
      <div class="inline-flex gap-2 flex-col items-end self-start">
        <QuantityInput :item />
        <div class="text-xs text-gray-400 group-hover:text-gray-700 flex leading-none items-center">
          <button v-if="storeSettings.showMoveToWishlist" class="mr-2 pr-2 border-r" @click="moveToWishList" type="button">Move to Wishlist</button>
          <button
            title="Remove Item"
            aria-label="Remove Item"
            @click="removeItem"
            type="button"
            class="flex items-center gap-1 hover:text-red-500 cursor-pointer">
            <Icon name="ion:trash" class="hidden md:inline-block" size="12" />
          </button>
        </div>
      </div>
    </div>
  </SwipeCard>
  
  <!-- Separate container for accessories and installation fee -->
  <div v-if="(item.accessories && item.accessories.length > 0) || item.installationFee || item.deliveryFee" class="mt-2 p-3 bg-gray-50 rounded-lg">
    <!-- Display accessories if any -->
    <div v-if="item.accessories && item.accessories.length > 0" class="mb-2">
      <div class="text-xs text-gray-500 mb-1 font-medium">Accessories:</div>
      <div class="space-y-1">
        <div 
          v-for="accessory in item.accessories" 
          :key="accessory.name"
          class="flex justify-between text-xs text-gray-600"
        >
          <span>+ {{ accessory.name }}</span>
          <span>Rs {{ accessory.price.toLocaleString() }}</span>
        </div>
      </div>
    </div>
    
    <!-- Display installation fee if any -->
    <div v-if="item.installationFee">
      <div class="text-xs text-gray-500 mb-1 font-medium">Services:</div>
      <div class="flex justify-between text-xs text-gray-600">
        <span>+ Installation Service ({{ item.installationFee.meters }}m cable)</span>
        <span>Rs {{ item.installationFee.totalFee.toLocaleString() }}</span>
      </div>
    </div>

    <!-- Display delivery fee if any -->
    <div v-if="item.deliveryFee">
      <div class="text-xs text-gray-500 mb-1 font-medium">Delivery:</div>
      <div class="flex justify-between text-xs text-gray-600">
        <span>+ {{ item.deliveryFee.floor }} Delivery</span>
        <span>Rs {{ item.deliveryFee.fee.toLocaleString() }}</span>
      </div>
    </div>
  </div>
  </li>
</template>
