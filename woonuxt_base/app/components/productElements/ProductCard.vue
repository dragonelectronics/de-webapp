<script setup lang="ts">
const route = useRoute();
const { storeSettings } = useAppConfig();
const { addToWishlist, removeFromWishlist, isInList } = useWishlist();
const { addToCart, isUpdatingCart } = useCart();
const { generateProductUrl } = useHelpers();
const { isAirConditioner } = useProductExtensions();
const props = defineProps({
  node: { type: Object as PropType<Product>, required: true },
  index: { type: Number, default: 1 },
});

const imgWidth = 280;
const imgHeight = Math.round(imgWidth * 1.125);

// example: ?filter=pa_color[green,blue],pa_size[large]
const filterQuery = ref(route.query?.filter as string);
const paColor = ref(filterQuery.value?.split('pa_color[')[1]?.split(']')[0]?.split(',') || []);

// watch filterQuery
watch(
  () => route.query,
  () => {
    filterQuery.value = route.query.filter as string;
    paColor.value = filterQuery.value?.split('pa_color[')[1]?.split(']')[0]?.split(',') || [];
  },
);

const mainImage = computed<string>(() => props.node?.image?.producCardSourceUrl || props.node?.image?.sourceUrl || '/images/placeholder.jpg');
const imagetoDisplay = computed<string>(() => {
  if (paColor.value.length) {
    const activeColorImage = props.node?.variations?.nodes.filter((variation) => {
      const hasMatchingAttributes = variation.attributes?.nodes.some((attribute) => paColor.value.some((color) => attribute?.value?.includes(color)));
      const hasMatchingSlug = paColor.value.some((color) => variation.slug?.includes(color));
      return hasMatchingAttributes || hasMatchingSlug;
    });
    if (activeColorImage?.length) return activeColorImage[0]?.image?.producCardSourceUrl || activeColorImage[0]?.image?.sourceUrl || mainImage.value;
  }
  return mainImage.value;
});

// Calculate savings
const savings = computed(() => {
  if (props.node.salePrice && props.node.regularPrice) {
    const regular = parseFloat(props.node.regularPrice.replace(/[^0-9.]/g, ''));
    const sale = parseFloat(props.node.salePrice.replace(/[^0-9.]/g, ''));
    return regular - sale;
  }
  return 0;
});

// Feature tags - will be populated from WooCommerce admin attributes
const featureTags = computed(() => {
  // This will be replaced with actual product attributes from WooCommerce
  // For now, using mock data. In the future, this will come from:
  // props.node.attributes?.nodes?.filter(attr => attr.visible)?.map(attr => attr.name)
  return ['1.5 Ton', 'Dual Inverter', 'Energy Star'];
});

// Model number - extracted from WooCommerce meta data (same as single product page)
const modelNumber = computed(() => {
  const metaData = props.node?.metaData;
  if (!metaData) return props.node.sku || '';
  
  const modelMeta = metaData.find((meta: any) => meta.key === 'product_model');
  return modelMeta?.value || props.node.sku || '';
});

// Wishlist functionality
const isWishlisted = computed(() => (props.node.databaseId ? isInList(props.node.databaseId) : false));

const toggleWishlist = () => {
  if (isWishlisted.value && props.node.databaseId) {
    removeFromWishlist(props.node.databaseId);
  } else {
    addToWishlist(props.node);
  }
};

// Add to cart functionality
const isAddingToCart = ref(false);
const addedToCart = ref(false);

const handleAddToCart = async () => {
  if (!props.node.databaseId) return;
  
  isAddingToCart.value = true;
  addedToCart.value = false;
  
  try {
    await addToCart({
      productId: props.node.databaseId,
      quantity: 1,
    });
    addedToCart.value = true;
    
    // Reset the "Added" state after 2 seconds
    setTimeout(() => {
      addedToCart.value = false;
    }, 2000);
  } catch (error) {
    console.error('Failed to add to cart:', error);
  } finally {
    isAddingToCart.value = false;
  }
};

// Button text based on state
const addToCartButtonText = computed(() => {
  if (addedToCart.value) return 'Added!';
  if (isAddingToCart.value) return 'Adding...';
  return 'Add to Cart';
});

// Stock status check
const isOutOfStock = computed(() => props.node.stockStatus === 'OUT_OF_STOCK');

// AC Calculator Modal
const showACCalculator = ref(false);
const isAircon = computed(() => isAirConditioner(props.node));
</script>

<template>
  <div class="relative group rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
    <!-- Image Section -->
    <div class="relative">
      <NuxtLink v-if="node.slug" :to="generateProductUrl(node)" :title="node.name">
        <NuxtImg
          v-if="imagetoDisplay"
          :width="imgWidth"
          :height="imgHeight"
          :src="imagetoDisplay"
          :alt="node.image?.altText || node.name || 'Product image'"
          :title="node.image?.title || node.name"
          :loading="index <= 3 ? 'eager' : 'lazy'"
          :sizes="`sm:${imgWidth / 2}px md:${imgWidth}px`"
          class="w-full aspect-9/8 object-contain object-top rounded-t-lg p-7"
          placeholder
          placeholder-class="blur-xl" />
      </NuxtLink>
      
      <!-- Sale Badge (Top Right) -->
      <SaleBadge :node="node" class="absolute top-2 right-2 z-20" />
      
      <!-- Communication Tags (Best Seller, etc.) -->
      <CommunicationTags 
        v-if="node.metaData" 
        :meta-data="node.metaData.filter(meta => meta && meta.key && meta.value) as { key: string; value: string }[]" 
        class="absolute top-2 left-2 z-10" />
    </div>

    <!-- Product Details Section -->
    <div class="p-3 sm:p-4">
      <!-- Product Name -->
      <NuxtLink v-if="node.slug" :to="generateProductUrl(node)" :title="node.name">
        <h2 class="text-base sm:text-lg font-bold text-gray-900 mb-1 group-hover:text-primary transition-colors duration-200 line-clamp-1 h-6 sm:h-7">
          {{ node.name }}
        </h2>
      </NuxtLink>
      
      <!-- Model Number -->
      <p class="text-xs sm:text-sm text-gray-500 mb-2">{{ modelNumber }}</p>
      
      <!-- Feature Tags -->
      <div class="flex flex-wrap gap-1 mb-2 sm:mb-3">
        <span 
          v-for="tag in featureTags" 
          :key="tag"
          class="product-card-feature-tags bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
          {{ tag }}
        </span>
      </div>
      
      <!-- Pricing -->
      <div class="mb-2 sm:mb-3">
        <div class="flex items-center gap-2 flex-wrap">
          <span
            :class="[
              'product-card-price text-lg sm:text-3xl font-bold',
              node.salePrice ? 'text-primary' : 'text-gray-800'
            ]"
          >
            {{ node.salePrice || node.regularPrice }}
          </span>
          <div v-if="savings > 0" class="text-xs grid sm:text-sm text-green-600 font-medium">
            <span v-if="node.salePrice && node.regularPrice" class="text-xs sm:text-sm text-gray-500 line-through">
              {{ node.regularPrice }}
            </span>
            Save Rs {{ savings.toFixed(0) }}
          </div>
        </div>
      </div>

      <!-- AC Calculator CTA (Air Conditioners only) -->
      <button
        v-if="isAircon"
        @click="showACCalculator = true"
        type="button"
        class="text-primary hover:text-primary-dark font-medium text-sm underline transition-colors duration-200 mb-3 text-left"
      >
        Is This AC Right for Me?
      </button>
      
      <!-- Action Buttons -->
      <div class="flex gap-2">
        <button 
          v-if="!isOutOfStock"
          type="button"
          :disabled="isAddingToCart"
          class="flex-1 bg-primary hover:bg-primary-dark text-white font-bold py-2 px-3 sm:px-4 rounded-lg transition-colors duration-200 text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          @click="handleAddToCart">
          <span>{{ addToCartButtonText }}</span>
          <LoadingIcon v-if="isAddingToCart" stroke="4" size="12" color="#fff" />
        </button>
        <NuxtLink
          v-else
          :to="generateProductUrl(node)"
          class="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-3 sm:px-4 rounded-lg transition-colors duration-200 text-sm sm:text-base flex items-center justify-center gap-2">
          <span>View Item</span>
        </NuxtLink>
                 <button 
           type="button" 
           class="bg-white border border-gray-300 rounded-lg p-2 hover:bg-gray-50 transition-colors duration-200 flex items-center justify-center aspect-square"
           @click="toggleWishlist">
           <Icon 
             :name="isWishlisted ? 'ion:heart' : 'ion:heart-outline'" 
             size="16" 
             :class="isWishlisted ? 'text-primary' : 'text-gray-600'" />
         </button>
      </div>
    </div>

    <!-- AC Room Calculator Modal -->
    <ACRoomCalculatorModal
      v-if="isAircon"
      :model-open="showACCalculator"
      :current-product="node"
      @close="showACCalculator = false"
    />
  </div>
</template>
