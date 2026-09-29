<script setup lang="ts">
interface Props {
  // Products - if provided, use these directly (no fetching)
  products?: any[];
  // Fetching options - if products not provided, fetch using these
  categorySlug?: string | string[];
  featured?: boolean;
  include?: number[];
  first?: number;
  limit?: number;
  orderby?: string;
  // Card type
  cardType?: 'default' | 'alternate';
  // Carousel settings
  slidesPerView?: number | 'auto';
  spaceBetween?: number;
  navigation?: boolean;
  pagination?: boolean;
  autoplay?: boolean | object;
  breakpoints?: { [width: number]: any; [ratio: string]: any };
  loop?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  slidesPerView: 3,
  spaceBetween: 32,
  navigation: true,
  pagination: true,
  autoplay: false,
  loop: false,
  cardType: 'default',
  first: 8,
  limit: 8,
  orderby: 'DATE',
  breakpoints: () => ({
    320: {
      slidesPerView: 1,
      spaceBetween: 16,
    },
    768: {
      slidesPerView: 2,
      spaceBetween: 24,
    },
    1024: {
      slidesPerView: 3,
      spaceBetween: 32,
    },
  }),
});

const swiperContainer = ref<HTMLElement>();
const swiper = ref<any>(null);
const swiperId = ref<string>('');

// Fetch products if not provided via props
const fetchedProducts = ref<any[]>([]);

// Only fetch if products are not provided
if (!props.products && (props.featured || props.categorySlug || props.include?.length)) {
  const queryParams: any = {
    orderby: props.orderby || 'DATE'
  };

  if (props.include?.length) {
    queryParams.include = props.include;
    queryParams.first = props.include.length;
  } else if (props.featured) {
    queryParams.featured = true;
    queryParams.first = props.first || props.limit || 8;
  } else if (props.categorySlug) {
    queryParams.slug = Array.isArray(props.categorySlug) ? props.categorySlug : [props.categorySlug];
    queryParams.first = props.first || 8;
  }

  const { data } = await useAsyncGql('getProducts', queryParams);
  fetchedProducts.value = data.value?.products?.nodes || [];
}

// Use provided products or fetched products
const carouselProducts = computed(() => props.products || fetchedProducts.value);
const nextButton = ref<HTMLElement>();
const prevButton = ref<HTMLElement>();
const paginationEl = ref<HTMLElement>();

// Watch for changes in carousel products and reinitialize Swiper if needed
watch(carouselProducts, async (newProducts) => {
  if (newProducts && newProducts.length > 0) {
    // If Swiper already exists, just update it
    if (swiper.value && !swiper.value.destroyed) {
      await nextTick();
      try {
        swiper.value.update();
      } catch (error) {
        console.warn('Failed to update Swiper, reinitializing:', error);
        await initializeSwiper();
      }
      return;
    }
    
    // If no Swiper exists, initialize it
    if (swiperContainer.value && !swiper.value) {
      await initializeSwiper();
    }
  }
}, { deep: true });

// Initialize Swiper using the plugin
const initializeSwiper = async () => {
  if (!process.client || !swiperContainer.value) return;
  
  try {
    const { $createSwiper } = useNuxtApp();
    
    // Add timeout to prevent hanging
    const result = await Promise.race([
      $createSwiper(swiperContainer.value, {
        slidesPerView: props.slidesPerView,
        spaceBetween: props.spaceBetween,
        loop: props.loop,
        navigation: props.navigation ? {
          nextEl: nextButton.value,
          prevEl: prevButton.value,
        } : false,
        pagination: props.pagination ? {
          el: paginationEl.value,
          clickable: true,
          dynamicBullets: true,
          dynamicMainBullets: 1,
        } : false,
        autoplay: props.autoplay,
        breakpoints: props.breakpoints,
      }),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Swiper initialization timeout')), 5000)
      )
    ]);
    
    if (result && typeof result === 'object' && 'swiper' in result && 'id' in result) {
      swiper.value = (result as any).swiper;
      swiperId.value = (result as any).id;
    }
  } catch (error) {
    console.error('Failed to initialize Swiper:', error);
    // Fallback: continue without Swiper functionality
  }
};

onMounted(async () => {
  // Wait for products to load first
  if (carouselProducts.value.length > 0) {
    await initializeSwiper();
  }
});

onUnmounted(() => {
  if (swiperId.value) {
    const { $destroySwiper } = useNuxtApp();
    $destroySwiper(swiperId.value);
  }
});
</script>

<template>
  <div v-if="carouselProducts && carouselProducts.length" class="container product-carousel-container">
    <div ref="swiperContainer" class="swiper">
      <div class="swiper-wrapper">
        <div 
          v-for="(product, index) in carouselProducts" 
          :key="product.id || product.databaseId || index" 
          class="swiper-slide"
        >
          <ProductCardAlternate v-if="cardType === 'alternate'" :node="product" :index="index" />
          <ProductCard v-else :node="product" :index="index" />
        </div>
      </div>
      
      <!-- Navigation buttons -->
      <div v-if="navigation" ref="prevButton" class="swiper-button-prev"></div>
      <div v-if="navigation" ref="nextButton" class="swiper-button-next"></div>
      
      <!-- Pagination -->
      <div v-if="pagination" ref="paginationEl" class="swiper-pagination"></div>
    </div>
  </div>
</template>

<style scoped>
.product-carousel-container {
  @apply relative w-full;
  padding-bottom: 3rem; /* Space for pagination */
  min-height: 200px; /* Ensure minimum height */
}

.swiper {
  @apply w-full;
  padding-bottom: 2rem; /* Additional space for pagination */
}

.swiper-slide {
  @apply h-auto;
}

/* Customize Swiper navigation buttons */
:deep(.swiper-button-next),
:deep(.swiper-button-prev) {
  @apply text-gray-600 hover:text-gray-900 transition-colors duration-200;
  width: 44px;
  height: 44px;
  margin-top: -22px;
  z-index: 10;
}

:deep(.swiper-button-next:after),
:deep(.swiper-button-prev:after) {
  font-size: 20px;
  font-weight: 600;
}

/* Customize Swiper pagination */
:deep(.swiper-pagination) {
  position: relative !important;
  bottom: auto !important;
  margin-top: 1.5rem;
  z-index: 1;
}

:deep(.swiper-pagination-bullet) {
  @apply bg-gray-300 opacity-100;
  width: 10px;
  height: 10px;
  margin: 0 4px;
}

:deep(.swiper-pagination-bullet-active) {
  @apply bg-gray-800;
}

/* Dynamic bullets styling */
:deep(.swiper-pagination-bullet-active-main) {
  @apply bg-gray-800;
  width: 12px;
  height: 12px;
}

:deep(.swiper-pagination-bullet-active-prev),
:deep(.swiper-pagination-bullet-active-next) {
  @apply bg-gray-500;
  width: 8px;
  height: 8px;
}

/* Mobile adjustments */
@media (max-width: 768px) {
  :deep(.swiper-button-next),
  :deep(.swiper-button-prev) {
    display: none;
  }
  
  .product-carousel-container {
    padding-bottom: 2.5rem;
  }
  
  .swiper {
    padding-bottom: 1.5rem;
  }
}
</style>
