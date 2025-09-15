<script setup lang="ts">
import { Swiper } from 'swiper'
import { Navigation, Pagination, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

interface Props {
  products: any[];
  slidesPerView?: number | 'auto';
  spaceBetween?: number;
  navigation?: boolean;
  pagination?: boolean;
  autoplay?: boolean | object;
  breakpoints?: object;
  loop?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  slidesPerView: 'auto',
  spaceBetween: 32,
  navigation: true,
  pagination: true,
  autoplay: false,
  loop: false,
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

onMounted(() => {
  if (swiperContainer.value) {
    swiper.value = new Swiper(swiperContainer.value, {
      modules: [Navigation, Pagination, Autoplay],
      slidesPerView: props.slidesPerView,
      spaceBetween: props.spaceBetween,
      loop: props.loop,
      navigation: props.navigation ? {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      } : false,
      pagination: props.pagination ? {
        el: '.swiper-pagination',
        clickable: true,
        dynamicBullets: true,
        dynamicMainBullets: 1,
      } : false,
      autoplay: props.autoplay,
      breakpoints: props.breakpoints,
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
  <div v-if="products && products.length" class="product-carousel-container">
    <div ref="swiperContainer" class="swiper">
      <div class="swiper-wrapper">
        <div 
          v-for="(product, index) in products" 
          :key="product.id || product.databaseId || index" 
          class="swiper-slide"
        >
          <ProductCard :node="product" :index="index" />
        </div>
      </div>
      
      <!-- Navigation buttons -->
      <div v-if="navigation" class="swiper-button-prev"></div>
      <div v-if="navigation" class="swiper-button-next"></div>
      
      <!-- Pagination -->
      <div v-if="pagination" class="swiper-pagination"></div>
    </div>
  </div>
</template>

<style scoped>
.product-carousel-container {
  @apply relative w-full;
  padding-bottom: 3rem; /* Space for pagination */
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
