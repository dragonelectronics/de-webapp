<template>
  <section class="relative bg-white">
    <div class="container mx-auto px-4 py-8">
      <div class="flex flex-col min-[1024px]:flex-row gap-6 min-[1024px]:gap-2">
        <!-- Left Side - Carousel (50% width) -->
        <div class="w-full min-[1024px]:w-1/2 relative">
          <div class="swiper carousel-v2 rounded-t-[60px] overflow-hidden" ref="swiperContainer">
            <div class="swiper-wrapper">
              <!-- Slide 1: September Pick -->
              <div class="swiper-slide relative">
                <!-- Background Image -->
                <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/images/hero/VENEZIA_AFBUYNOW.webp')"></div>
              </div>

              <!-- Slide 2: Air Conditioner Promo -->
              <div class="swiper-slide relative">
                <!-- Background Image -->
                <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/images/hero/FLACON_AFBUYNOW.webp')"></div>
              </div>

              <!-- Slide 3: WhatsApp Support -->
              <div class="swiper-slide relative">
                <!-- Background Image -->
                <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/images/hero/MD16GQSA1_AFBUYNOW.webp')"></div>
                
              </div>
            </div>
          </div>
          
          <!-- Fixed Controls Bar (stays outside the carousel) -->
          <div class="bg-black rounded-b-[60px] px-8 py-8">
            <div class="flex justify-center justify-center items-center gap-3">
              <!-- Progress indicators -->
              <div v-for="(_, i) in slideCount" :key="i" class="w-16 h-1 bg-white/30 rounded-full overflow-hidden">
                <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: (slideProgress[i] ?? 0) + '%' }"></div>
              </div>

              <!-- Control buttons -->
              <div class="flex items-center justify-center gap-2 ml-2">
                <button
                  type="button"
                  aria-label="Previous slide"
                  class="w-9 h-9 rounded-full flex items-center justify-center bg-accent text-white hover:bg-white/20 focus:outline-none transition"
                  @click="goPrev"
                >
                  <Icon name="ion:chevron-back" size="18" />
                </button>
                <button
                  type="button"
                  aria-label="Pause or play"
                  class="w-9 h-9 rounded-full flex items-center justify-center bg-accent text-white hover:bg-white/20 focus:outline-none transition"
                  @click="toggleAutoplay"
                >
                  <Icon :name="isPaused ? 'ion:play' : 'ion:pause'" size="16" />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  class="w-9 h-9 rounded-full flex items-center justify-center bg-accent text-white hover:bg-white/20 focus:outline-none transition"
                  @click="goNext"
                >
                  <Icon name="ion:chevron-forward" size="18" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Side - Callout Cards (50% width) -->
        <div class="w-full min-[1024px]:w-1/2 flex flex-col gap-6">
          <!-- Top: Rogers Capital Banner -->
          <div 
            class="mx-4 flex-1 relative overflow-hidden cursor-pointer hover:opacity-90 transition-opacity duration-200 rounded-[3rem] bg-contain bg-center bg-no-repeat bg-[#233870] min-h-[200px] md:min-h-[250px] min-[1024px]:min-h-[280px]"
            style="background-image: url('/images/hero/ROGERS_CAPITAL_02.webp')"
          >
          </div>
  
          <!-- WhatsApp Banner (commented out) -->
          <!-- <div 
            class="mx-4 flex-1 relative overflow-hidden cursor-pointer hover:opacity-90 transition-opacity duration-200 flex items-center justify-center rounded-[3rem] bg-[#25D366] px-6 py-8"
            @click="handleServiceClick"
          >
            <div class="text-center w-full">
              <h3 class="text-white font-bold text-xl md:text-4xl mb-6 leading-tight">
                Our Customer Relationship Team is<br>available for live chat
              </h3>
              <button class="bg-white rounded-xl px-6 py-3 flex items-center justify-center gap-3 mx-auto hover:bg-gray-50 transition-colors duration-200">
                <Icon name="ion:logo-whatsapp" size="24" class="text-[#25D366]" />
                <span class="text-[#25D366] font-bold text-lg">Whatsapp us</span>
              </button>
            </div>
          </div> -->

          <!-- Bottom: WhatsApp Banner -->
          <div class="flex-1">
            <Banner
              image-src="/images/hero/CAREANDMAINTENANCE_AFBUYNOW.avif"
              alt="Care and Maintenance videos — extend your appliances' lifespan"
              content-position="center"
              vertical-align="bottom"
              text-color="light"
              full-width-content
              paragraph-dark
              content-below-on-mobile
              paragraph="Discover our Care & Maintenance videos and learn how to extend your appliances lifespan and maintain smooth performance."
              button-text="Explore Now"
              @button-click="handleCareMaintenanceClick"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const swiperContainer = ref<HTMLElement>()
const swiper = ref<any>(null)
const swiperId = ref<string>('')
const isPaused = ref(false)
const slideCount = ref(0)
const slideProgress = ref<number[]>([])
const currentSlide = ref(0)
const progressInterval = ref<any>(null)

const startProgressAnimation = () => {
  if (progressInterval.value) {
    clearInterval(progressInterval.value)
  }
  
  if (currentSlide.value < 0 || currentSlide.value >= slideCount.value) {
    currentSlide.value = 0
  }
  
  slideProgress.value = Array(slideCount.value).fill(0)
  
  // Start progress animation for current slide
  const slideDuration = 7000 // 5 seconds
  const updateInterval = 50 // Update every 50ms for smooth animation
  const progressIncrement = (updateInterval / slideDuration) * 100
  
  progressInterval.value = setInterval(() => {
    if (!isPaused.value) {
      const idx = Math.max(0, Math.min(slideCount.value - 1, Number(currentSlide.value) || 0))
      slideProgress.value[idx] = (slideProgress.value[idx] ?? 0) + progressIncrement
      
      if ((slideProgress.value[idx] ?? 0) >= 100) {
        slideProgress.value[idx] = 100
        clearInterval(progressInterval.value)
        
        // Auto advance to next slide
        if (swiper.value && typeof swiper.value.slideNext === 'function') {
          swiper.value.slideNext()
        }
      }
    }
  }, updateInterval)
}

onMounted(async () => {
  if (!process.client || !swiperContainer.value) return;
  
  const { $createSwiper } = useNuxtApp();
  
  const result = await $createSwiper(swiperContainer.value, {
    slidesPerView: 1,
    spaceBetween: 0,
    loop: true,
    autoplay: false,
    speed: 800,
    effect: 'slide',
    on: {
      slideChange: () => {
        if (swiper.value && typeof swiper.value.realIndex === 'number') {
          currentSlide.value = swiper.value.realIndex
          startProgressAnimation()
        }
      },
      init: () => {
        currentSlide.value = 0
        setTimeout(() => {
          startProgressAnimation()
        }, 100)
      }
    }
  });
  
  if (result) {
    swiper.value = result.swiper;
    swiperId.value = result.id;
    const total = swiperContainer.value?.querySelectorAll('.swiper-slide:not(.swiper-slide-duplicate)').length ?? 0
    slideCount.value = total
    slideProgress.value = Array(total).fill(0)
  }
})

const toggleAutoplay = () => {
  isPaused.value = !isPaused.value
  
  if (isPaused.value) {
    if (progressInterval.value) {
      clearInterval(progressInterval.value)
    }
  } else {
    startProgressAnimation()
  }
}

const goNext = () => {
  if (swiper.value && typeof swiper.value.slideNext === 'function') {
    swiper.value.slideNext()
    startProgressAnimation()
  }
}

const goPrev = () => {
  if (swiper.value && typeof swiper.value.slidePrev === 'function') {
    swiper.value.slidePrev()
    startProgressAnimation()
  }
}

// Event handlers for right side cards
const handleXboomClick = () => {
  // Navigate to xboom product page or category
  navigateTo('/product-category/audio')
}

const handleServiceClick = () => {
  // Navigate to service/support page
  navigateTo('/contact')
}

const handleCareMaintenanceClick = () => {
  navigateTo('/care-maintenance')
}

onUnmounted(() => {
  if (progressInterval.value) {
    clearInterval(progressInterval.value)
  }
  if (swiperId.value) {
    const { $destroySwiper } = useNuxtApp();
    $destroySwiper(swiperId.value);
  }
})
</script>

<style scoped>
@import 'swiper/css';

.carousel-v2 {
  @apply w-full;
  overflow: hidden;
  height: 88%;
}

.swiper-slide {
  @apply min-h-[500px] min-[1024px]:min-h-[600px] flex items-center;
  width: 100% !important;
  flex-shrink: 0;
}

/* Font outline effect for "PICK" text */
.font-outline-2 {
  -webkit-text-fill-color: transparent;
  -webkit-text-stroke-width: 2px;
  -webkit-text-stroke-color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

/* Mobile-first responsive design */
@media (max-width: 1023px) {
  .swiper-slide {
    min-height: 400px;
    padding: 0;
  }
}

/* Tablet: 1:1 square from 440px */
@media (min-width: 440px) and (max-width: 1023px) {
  .swiper-slide {
    aspect-ratio: 1 / 1;
  }
  
  .text-5xl {
    font-size: 2.5rem;
    line-height: 1.1;
  }
  
  .text-4xl {
    font-size: 2rem;
    line-height: 1.2;
  }
  
  /* Stack layout on mobile/tablet */
  .flex.flex-col.min-\[1024px\]\:flex-row {
    gap: 1.5rem;
  }
}

@media (max-width: 639px) {
  .text-5xl {
    font-size: 2rem;
    line-height: 1.1;
  }
  
  .text-4xl {
    font-size: 1.75rem;
    line-height: 1.2;
  }
  
  .text-lg {
    font-size: 1rem;
    line-height: 1.5rem;
  }
  
  .swiper-slide {
    min-height: 350px;
  }
  
  .p-8 {
    padding: 1.5rem;
  }
}

/* Large screen optimizations */
@media (min-width: 1024px) {
  .text-6xl {
    font-size: 3.75rem;
    line-height: 1;
  }
  
  .text-5xl {
    font-size: 3rem;
    line-height: 1;
  }
}
</style>

