<script setup lang="ts">
import { Swiper } from 'swiper'
import { Navigation, Pagination, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

interface Props {
  products?: any[];
  // Targeting options - if provided, will fetch products instead of using products prop
  categorySlugs?: string[];
  tagSlugs?: string[];
  productIds?: string[];
  excludeIds?: string[];
  featured?: boolean;
  orderBy?: 'DATE' | 'RATING' | 'PRICE' | 'TITLE' | 'MENU_ORDER';
  order?: 'ASC' | 'DESC';
  limit?: number;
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
  slidesPerView: 'auto',
  spaceBetween: 32,
  navigation: true,
  pagination: true,
  autoplay: false,
  loop: false,
  orderBy: 'DATE',
  order: 'DESC',
  limit: 10,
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
const carouselProducts = ref<any[]>([]);
const nextButton = ref<HTMLElement>();
const prevButton = ref<HTMLElement>();
const paginationEl = ref<HTMLElement>();

// Check if we need to fetch products based on targeting options
const shouldFetchProducts = computed(() => {
  return props.categorySlugs?.length || 
         props.tagSlugs?.length || 
         props.productIds?.length || 
         props.excludeIds?.length ||
         props.featured !== undefined;
});

// Fetch products based on targeting options
const fetchTargetedProducts = async () => {
  if (!shouldFetchProducts.value) {
    carouselProducts.value = props.products || [];
    return;
  }

  try {
    // Build query variables
    const queryVars: any = {
      first: props.limit,
      orderby: props.orderBy,
    };

    // Add category filtering
    if (props.categorySlugs?.length) {
      queryVars.slug = props.categorySlugs;
    }

    // Add tag filtering (we'll need to extend the GraphQL query)
    if (props.tagSlugs?.length) {
      queryVars.tagSlugs = props.tagSlugs;
    }

    // Add specific product IDs (convert to integers)
    if (props.productIds?.length) {
      queryVars.include = props.productIds.map(id => parseInt(id, 10));
    }

    // Add exclusion IDs (convert to integers)
    if (props.excludeIds?.length) {
      queryVars.exclude = props.excludeIds.map(id => parseInt(id, 10));
    }

    // Add featured filter
    if (props.featured !== undefined) {
      queryVars.featured = props.featured;
    }

    const { data } = await useAsyncGql('getProducts', queryVars);
    carouselProducts.value = data.value?.products?.nodes || [];
  } catch (error) {
    console.error('Error fetching targeted products:', error);
    carouselProducts.value = props.products || [];
  }
};

// Watch for changes in targeting props
watch([
  () => props.categorySlugs,
  () => props.tagSlugs,
  () => props.productIds,
  () => props.excludeIds,
  () => props.featured,
  () => props.orderBy,
  () => props.limit
], () => {
  fetchTargetedProducts();
}, { immediate: true });

// Watch for changes in products prop
watch(() => props.products, (newProducts) => {
  if (!shouldFetchProducts.value) {
    carouselProducts.value = newProducts || [];
  }
}, { immediate: true });

// Watch for changes in carousel products and update Swiper
watch(carouselProducts, async (newProducts) => {
  if (newProducts && newProducts.length > 0 && swiper.value) {
    // Wait for DOM to update with new products
    await nextTick();
    
    // Wait for new images to load
    const images = swiperContainer.value?.querySelectorAll('img')
    if (images && images.length > 0) {
      await Promise.all(Array.from(images).map(img => {
        return new Promise(resolve => {
          if (img.complete) {
            resolve(true)
          } else {
            img.onload = () => resolve(true)
            img.onerror = () => resolve(true)
          }
        })
      }))
    }
    
    // Update Swiper dimensions
    setTimeout(() => {
      if (swiper.value) {
        swiper.value.update();
      }
    }, 100);
  }
}, { deep: true });

onMounted(async () => {
  await nextTick() // Wait for DOM to be ready
  
  // Wait for images to load before initializing Swiper
  const images = swiperContainer.value?.querySelectorAll('img')
  if (images && images.length > 0) {
    await Promise.all(Array.from(images).map(img => {
      return new Promise(resolve => {
        if (img.complete) {
          resolve(true)
        } else {
          img.onload = () => resolve(true)
          img.onerror = () => resolve(true) // Resolve even on error
        }
      })
    }))
  }
  
  // Additional delay to ensure layout is stable
  await new Promise(resolve => setTimeout(resolve, 100))
  
  if (swiperContainer.value) {
    swiper.value = new Swiper(swiperContainer.value, {
      modules: [Navigation, Pagination, Autoplay],
      slidesPerView: props.slidesPerView,
      spaceBetween: props.spaceBetween,
      loop: props.loop,
      observer: true, // Enable observer for dynamic content changes
      observeParents: true, // Watch parent elements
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
      on: {
        resize: () => {
          // Recalculate dimensions when window resizes
          if (swiper.value) {
            swiper.value.update()
          }
        }
      }
    });
  }
});

onUnmounted(() => {
  if (swiper.value) {
    swiper.value.destroy(true, true);
  }
});
</script>

<template>
  <div v-if="carouselProducts && carouselProducts.length" class="product-carousel-container">
    <div ref="swiperContainer" class="swiper">
      <div class="swiper-wrapper">
        <div 
          v-for="(product, index) in carouselProducts" 
          :key="product.id || product.databaseId || index" 
          class="swiper-slide"
        >
          <ProductCard :node="product" :index="index" />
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
