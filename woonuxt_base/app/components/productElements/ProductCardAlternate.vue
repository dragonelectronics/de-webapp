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

const imgWidth = 400;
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

// Calculate discount percentage
const discountPercentage = computed(() => {
  if (props.node.salePrice && props.node.regularPrice) {
    const regular = parseFloat(props.node.regularPrice.replace(/[^0-9.]/g, ''));
    const sale = parseFloat(props.node.salePrice.replace(/[^0-9.]/g, ''));
    const discount = ((regular - sale) / regular) * 100;
    return Math.round(discount);
  }
  return 0;
});

// Check if product is new (based on metaData or recent date)
const isNewProduct = computed(() => {
  const metaData = props.node?.metaData;
  if (!metaData) return false;
  
  const isNewMeta = metaData.find((meta: any) => meta.key === 'is_new_product');
  return isNewMeta?.value === 'yes' || isNewMeta?.value === true;
});

// Check if limited stock (based on stock status)
const isLimitedStock = computed(() => {
  return props.node.stockStatus === 'LOW_STOCK' || props.node.stockQuantity < 10;
});

// Feature tags - extracted from product attributes
const featureTags = computed(() => {
  const attributes = props.node?.attributes?.nodes;
  if (!attributes || !attributes.length) {
    // Fallback to mock data if no attributes available (matching ProductCard behavior)
    return ['1.5 Ton', 'Dual Inverter', 'Energy Star'];
  }
  
  // Get visible attributes or first 4 attributes
  return attributes
    .filter((attr: any) => attr && attr.name)
    .slice(0, 4)
    .map((attr: any) => attr.name);
});

// Model number - extracted from WooCommerce meta data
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
  <div class="relative group rounded-3xl bg-white overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 cursor-pointer">
    <!-- Product Title and Badges -->
    <div class="p-4 sm:p-6 pb-2">
      <div class="flex items-start justify-between gap-3 mb-3">
        <div class="flex-1 min-w-0">
          <NuxtLink v-if="node.slug" :to="generateProductUrl(node)" :title="node.name">
            <h2 class="text-lg sm:text-lg font-bold text-gray-900 leading-tight mb-3 line-clamp-2 min-h-[3rem] sm:min-h-[3.5rem]">
              {{ node.name }}
            </h2>
          </NuxtLink>
          
          <!-- Badges -->
          <div class="flex flex-col gap-1.5">
            <CommunicationTags 
        v-if="node.metaData" 
        :meta-data="node.metaData.filter(meta => meta && meta.key && meta.value) as { key: string; value: string }[]" 
        class="absolute z-10 -mt-2 -ml-0.5" />
          </div>
        </div>
        
        <!-- Sale Badge -->
        <div v-if="discountPercentage > 0" style="background-color: #FE0000;" class="flex-shrink-0 bg-accent text-white rounded-full px-4 sm:px-2 py-2 sm:py-2 min-w-[80px] sm:min-w-[80px]">
          <div class="text-3xl sm:text-4xl font-bold text-center leading-none">
            {{ discountPercentage }}%
          </div>
        </div>
      </div>
    </div>

    <!-- Image Section -->
    <div class="relative px-4 sm:px-8">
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
          preset="product"
          class="w-full aspect-square object-contain"
          placeholder
          placeholder-class="blur-xl" />
      </NuxtLink>
      
      <!-- AC Calculator CTA (Air Conditioners only) -->
      <button
        v-if="isAircon"
        @click.stop="showACCalculator = true"
        type="button"
        class="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-primary hover:text-primary-dark font-medium text-sm underline transition-colors duration-200 bg-gray-100 px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1.5 whitespace-nowrap"
      >
        <Icon name="ion:calculator-outline" size="16" class="text-primary flex-shrink-0" />
        <span>Choose the Right AC</span>
      </button>
    </div>

    <!-- Product Details Section -->
    <div class="p-4 sm:p-6 pt-3">
      <!-- Model Number -->
      <p v-if="modelNumber" class="text-gray-700 font-bold uppercase tracking-wide text-center mb-2" style="font-size: 0.7rem;">
        Model {{ modelNumber }}
      </p>
      
      <!-- Feature Tags
      <div v-if="featureTags.length > 0" class="flex flex-wrap gap-2 mb-2 mt-2">
        <span 
          v-for="tag in featureTags" 
          :key="tag"
          class="product-card-feature-tags bg-gray-200 text-gray-700 text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-1.5 rounded-full font-medium">
          {{ tag }}
        </span>
      </div> -->
      
      <!-- Pricing Section -->
      <div class="mb-4 sm:mb-2">
        <!-- Price layout for SALE items - Three column design -->
        <div v-if="node.salePrice">
          <!-- Labels Row -->
          <div class="flex items-center gap-0 mb-0.5">
            <div class="flex-1 text-center">
              <span class="font-semibold text-gray-700 uppercase tracking-wide" style="font-size: 0.75rem;">
                Retail Price
              </span>
            </div>
            <div class="w-px h-4 bg-gray-300"></div>
            <div class="flex-1 text-center">
              <span class="font-semibold uppercase tracking-wide" style="color: #FE0000; font-size: 0.75rem;">
                Discount
              </span>
            </div>
            <div class="w-px h-4 bg-gray-300"></div>
            <div class="flex-1 text-center">
              <span class="font-semibold uppercase tracking-wide" style="color: #FE0000; font-size: 0.75rem;">
                Promo Price
              </span>
            </div>
          </div>
          
          <!-- Prices Row -->
          <div class="flex items-center gap-0 mb-1">
            <div class="flex-1 text-center">
              <span class="text-gray-500 leading-none" style="text-decoration: line-through; text-decoration-thickness: 1px; font-size: 1.2rem;">
                <span style="font-weight: 600;">Rs </span><span class="font-bold">{{ node.rawRegularPrice ? parseFloat(node.rawRegularPrice).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '' }}</span>
              </span>
            </div>
            <div class="w-px h-6 bg-gray-300"></div>
            <div class="flex-1 text-center">
              <span class="leading-none font-bold" style="color: #FE0000; font-size: 1.2rem;">
                Rs {{ savings.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }}
              </span>
            </div>
            <div class="w-px h-6 bg-gray-300"></div>
            <div class="flex-1 text-center">
              <span class="leading-none" style="color: #FE0000; font-size: 1.2rem;">
                <span style="font-weight: 600;">Rs </span><span class="font-bold">{{ node.rawSalePrice ? parseFloat(node.rawSalePrice).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '' }}</span>
              </span>
            </div>
          </div>
          
          <!-- VAT INC note -->
          <!-- <div class="text-center mt-1">
            <span class="text-xs sm:text-xs text-gray-600 font-medium uppercase tracking-wide">
              All prices are VAT included
            </span>
          </div> -->
        </div>
        
        <!-- Regular price layout (no sale) - Simple display with matching height -->
        <div v-else class="flex flex-col">
          <!-- Label -->
          <div class="mb-0.5">
            <span class="font-semibold text-gray-700 uppercase tracking-wide" style="font-size: 0.75rem;">
              Retail Price
            </span>
          </div>
          
          <!-- Price -->
          <div class="mb-1">
            <span class="product-card-price text-gray-800 leading-none" style="font-size: 1.2rem;">
              <span style="font-weight: 600;">Rs </span><span class="font-bold">{{ node.rawRegularPrice ? parseFloat(node.rawRegularPrice).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '' }}</span>
            </span>
          </div>
          
          <!-- VAT INC note -->
          <!-- <div class="mt-1">
            <span class="text-xs sm:text-xs text-gray-600 font-medium uppercase tracking-wide">
              All prices are VAT included
            </span>
          </div> -->
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-2 sm:gap-3">
        <button 
          v-if="!isOutOfStock"
          type="button"
          :disabled="isAddingToCart"
          class="flex-1 bg-primary hover:bg-primary-dark text-white font-bold py-3 sm:py-4 px-4 sm:px-6 rounded-full transition-colors duration-200 text-base sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          @click="handleAddToCart">
          <span>{{ addToCartButtonText }}</span>
          <LoadingIcon v-if="isAddingToCart" stroke="4" size="20" color="#fff" />
        </button>
        <NuxtLink
          v-else
          :to="generateProductUrl(node)"
          class="flex-1 bg-gray-400 hover:bg-gray-500 text-white font-bold py-3 sm:py-4 px-4 sm:px-6 rounded-full transition-colors duration-200 text-base sm:text-lg flex items-center justify-center gap-2">
          <span>View Item</span>
        </NuxtLink>
        <button 
          type="button" 
          class="bg-white rounded-xl transition-colors duration-200 flex items-center justify-center aspect-square"
          @click="toggleWishlist">
          <Icon 
            :name="isWishlisted ? 'ion:heart' : 'ion:heart-outline'" 
            size="30" 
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

