<template>
  <section class="relative bg-white">
    <div class="container mx-auto px-4 py-8">
      <div class="flex flex-col lg:flex-row gap-6 lg:gap-2">
        <!-- Left Side - Carousel (50% width) -->
        <div class="w-full lg:w-1/2 relative">
          <div class="swiper carousel-v2 rounded-t-[60px] overflow-hidden" ref="swiperContainer">
            <div class="swiper-wrapper">
              <!-- Slide 1: September Pick -->
              <div class="swiper-slide relative">
                <!-- Gradient Background -->
                <div class="absolute inset-0 bg-gradient-to-br from-orange-500 via-pink-500 to-purple-600"></div>
                
                <div class="relative z-10 h-full flex flex-col justify-center p-8 lg:p-12">
                  <div class="space-y-6">
                    <h2 class="text-5xl lg:text-6xl font-bold leading-tight text-white">
                      SEPTEMBER <span class="font-outline-2">PICK</span>
                    </h2>
                    
                    <p class="text-lg text-white/90 max-w-md">
                      Promo valid until 06 Oct or while stock lasts
                    </p>
                  </div>
                </div>
              </div>

              <!-- Slide 2: Air Conditioner Promo -->
              <div class="swiper-slide relative">
                <!-- Background Image -->
                <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/images/banners/Airconbanner.png')"></div>
                <div class="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent"></div>
                
                <div class="relative z-10 h-full flex flex-col justify-center p-8 lg:p-12">
                  <div class="space-y-6">
                    <h2 class="text-4xl lg:text-5xl font-bold leading-tight text-white drop-shadow-lg">
                      Cool Comfort
                      <span class="text-accent block">All Season Long</span>
                    </h2>
                    
                    <p class="text-lg text-white/90 max-w-md drop-shadow-md">
                      Experience energy-efficient cooling with LG's advanced air conditioning technology
                    </p>
                  </div>
                </div>
              </div>

              <!-- Slide 3: WhatsApp Support -->
              <div class="swiper-slide relative">
                <!-- Background Image -->
                <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/images/banners/whatsappUScrt.png')"></div>
                <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                
                <div class="relative z-10 h-full flex flex-col justify-center p-8 lg:p-12">
                  <div class="space-y-6">
                    <h2 class="text-4xl lg:text-5xl font-bold leading-tight text-white drop-shadow-lg">
                      Connect With Us
                      <span class="text-green-400 block">On WhatsApp</span>
                    </h2>
                    
                    <p class="text-lg text-white/90 max-w-md drop-shadow-md">
                      Get instant support and product information through our WhatsApp service
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Fixed Controls Bar (stays outside the carousel) -->
          <div class="bg-black rounded-b-[60px] px-8 py-6">
            <div class="flex justify-center justify-center items-center gap-3">
              <!-- Progress indicators -->
              <div class="w-16 h-1 bg-white/30 rounded-full overflow-hidden">
                <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[0] + '%' }"></div>
              </div>
              <div class="w-16 h-1 bg-white/30 rounded-full overflow-hidden">
                <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[1] + '%' }"></div>
              </div>
              <div class="w-16 h-1 bg-white/30 rounded-full overflow-hidden">
                <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[2] + '%' }"></div>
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
        <div class="w-full lg:w-1/2 flex flex-col gap-6">
          <!-- Top: Banner Component with LG xboom -->
          <div class="flex-1">
            <Banner
              image-src="/images/banners/Asset1-8(2).png"
              alt="LG xboom Stage 301 - Now Available"
              button-text="Shop Now"
              content-position="left"
              content-alignment="left"
              verticalAlign="bottom"
              text-color="light"
              button-variant="accent"
              @button-click="handleXboomClick"
            />
          </div>

          <!-- Bottom: Static Image/Banner -->
          <div 
            class="mx-4 flex-1 relative rounded-[60px] overflow-hidden cursor-pointer hover:opacity-90 transition-opacity duration-200 bg-gradient-to-br from-pink-600 via-pink-500 to-red-500 flex items-center justify-center"
            @click="handleServiceClick"
          >
            <div class="text-center">
              <img style ="transform: scale(1.1);" src="/images/banners/OURPROMISETHESERVICE.png" alt="Our Promise - The Service" class="w-full h-full object-cover">
            </div>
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
const slideProgress = ref<[number, number, number]>([0, 0, 0])
const currentSlide = ref(0)
const progressInterval = ref<any>(null)

const startProgressAnimation = () => {
  if (progressInterval.value) {
    clearInterval(progressInterval.value)
  }
  
  // Ensure currentSlide is within bounds
  if (currentSlide.value < 0 || currentSlide.value >= 3) {
    currentSlide.value = 0
  }
  
  // Reset all progress bars
  slideProgress.value = [0, 0, 0]
  
  // Start progress animation for current slide
  const slideDuration = 5000 // 5 seconds
  const updateInterval = 50 // Update every 50ms for smooth animation
  const progressIncrement = (updateInterval / slideDuration) * 100
  
  progressInterval.value = setInterval(() => {
    if (!isPaused.value) {
      const idx = (Math.max(0, Math.min(2, Number(currentSlide.value) || 0)) as 0 | 1 | 2)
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
  @apply min-h-[500px] lg:min-h-[600px] flex items-center;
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
  
  .text-5xl {
    font-size: 2.5rem;
    line-height: 1.1;
  }
  
  .text-4xl {
    font-size: 2rem;
    line-height: 1.2;
  }
  
  /* Stack layout on mobile/tablet */
  .flex.flex-col.lg\\:flex-row {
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

