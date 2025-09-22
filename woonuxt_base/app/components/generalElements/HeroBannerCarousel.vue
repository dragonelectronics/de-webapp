<template>
  <section class="relative min-h-[600px] bg-white">
    <div class="swiper hero-carousel" ref="swiperContainer">
      <div class="swiper-wrapper">
        <!-- Slide 1: LG Innovation Days -->
        <div class="swiper-slide relative">
          <!-- Background Image -->
          <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/images/banners/2025_MS_OLED-TV-NCAA_MB_D_1600x600.avif')"></div>
          <div class="absolute inset-0"></div>
          
          <div class="container mx-auto px-4 h-full flex items-center relative z-10">
            <div class="w-full">
              <!-- Text Content -->
              <div class="space-y-6 max-w-[44rem]">
                <div class="space-y-2">
                
                  <h1 class="text-4xl lg:text-6xl font-bold leading-tight text-white drop-shadow-lg">
                    Elevate the game with up to 40% off TVs 
                    <span class="text-accent">Save up to Rs20,000</span>
                  </h1>
                </div>
                
                <p class="text-lg text-white/90 max-w-lg drop-shadow-md">
                  Bring home brilliant picture quality on an epic screen with savings on select OLED, QNED and UHD TVs.</p>
            
                <div class="flex flex-col sm:flex-row gap-4">
                  <button class="px-8 py-4 bg-accent text-white font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200">
                    Shop LG TVs
                  </button>
                </div>
                
                <!-- Progress indicators + controls -->
                <div class="flex items-center gap-3 pt-4">
                  <div class="w-16 h-1 bg-white/30 rounded-full overflow-hidden">
                    <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[0] + '%' }"></div>
                  </div>
                  <div class="w-16 h-1 bg-white/30 rounded-full overflow-hidden">
                    <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[1] + '%' }"></div>
                  </div>
                  <div class="w-16 h-1 bg-white/30 rounded-full overflow-hidden">
                    <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[2] + '%' }"></div>
                  </div>

                  <!-- Inline controls -->
                  <div class="flex items-center gap-2 ml-2 z-10">
                    <button
                      type="button"
                      aria-label="Previous slide"
                      class="w-9 h-9 rounded-full flex items-center justify-center bg-gray-900 text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-accent transition"
                      @click="goPrev"
                    >
                      <Icon name="ion:chevron-back" size="18" />
                    </button>
                    <button
                      type="button"
                      aria-label="Pause or play"
                      class="w-9 h-9 rounded-full flex items-center justify-center bg-gray-900 text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-accent transition"
                      @click="toggleAutoplay"
                    >
                      <Icon :name="isPaused ? 'ion:play' : 'ion:pause'" size="16" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next slide"
                      class="w-9 h-9 rounded-full flex items-center justify-center bg-gray-900 text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-accent transition"
                      @click="goNext"
                    >
                      <Icon name="ion:chevron-forward" size="18" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Slide 2: Heat Pump Dryer -->
        <div class="swiper-slide relative">
          <!-- Background Image -->
          <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/images/banners/HS_HeatPump_Dryer_Save300-v2_1600x600.avif')"></div>
          <div class="absolute inset-0"></div>
          
          <div class="container mx-auto px-4 h-full flex items-center relative z-10">
            <div class="w-full">
              <!-- Text Content -->
              <div class="space-y-6 max-w-4xl">
                <div class="space-y-2">
                  <span class="text-accent font-semibold tracking-wide uppercase text-sm">
                    Heat Pump Technology
                  </span>
                  <h1 class="text-4xl lg:text-4xl font-bold leading-tight text-black drop-shadow-lg">
                    Save up to 
                    <span class="text-accent">$300</span> 
                    on Heat Pump Dryers
                  </h1>
                </div>
                
                <p class="text-lg text-black/90 max-w-lg drop-shadow-md">
                  Experience energy-efficient drying with LG's advanced heat pump technology. Save money on energy bills while protecting your clothes with gentle, low-temperature drying.
                </p>
                
                <div class="flex flex-col sm:flex-row gap-4">
                  <button class="px-8 py-4 bg-accent text-white font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200">
                    Shop Heat Pump Dryers
                  </button>
                </div>
        
               
                
                <!-- Progress indicators + controls -->
                <div class="flex items-center gap-3 pt-4">
                  <div class="w-16 h-1 bg-gray-300 rounded-full overflow-hidden">
                    <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[0] + '%' }"></div>
                  </div>
                  <div class="w-16 h-1 bg-gray-300 rounded-full overflow-hidden">
                    <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[1] + '%' }"></div>
                  </div>
                  <div class="w-16 h-1 bg-gray-300 rounded-full overflow-hidden">
                    <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[2] + '%' }"></div>
                  </div>

                  <!-- Inline controls -->
                  <div class="flex items-center gap-2 ml-2 z-10">
                    <button
                      type="button"
                      aria-label="Previous slide"
                      class="w-9 h-9 rounded-full flex items-center justify-center bg-gray-900 text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-accent transition"
                      @click="goPrev"
                    >
                      <Icon name="ion:chevron-back" size="18" />
                    </button>
                    <button
                      type="button"
                      aria-label="Pause or play"
                      class="w-9 h-9 rounded-full flex items-center justify-center bg-gray-900 text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-accent transition"
                      @click="toggleAutoplay"
                    >
                      <Icon :name="isPaused ? 'ion:play' : 'ion:pause'" size="16" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next slide"
                      class="w-9 h-9 rounded-full flex items-center justify-center bg-gray-900 text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-accent transition"
                      @click="goNext"
                    >
                      <Icon name="ion:chevron-forward" size="18" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Slide 3: Smart Home Appliances -->
        <div class="swiper-slide relative">
          <!-- Background Image -->
          <div class="absolute inset-0 bg-cover bg-center bg-no-repeat" style="background-image: url('/images/banners/HS_REF_BOGO_August-v6_1600x600.avif')"></div>
          <div class="absolute inset-0"></div>
          
          <div class="container mx-auto px-4 h-full flex items-center relative z-10">
            <div class="w-full">
              <!-- Text Content -->
              <div class="space-y-6 max-w-[44rem]">
                <div class="space-y-2">
                  <span class="text-accent font-semibold tracking-wide uppercase text-sm">
                    Smart Home
                  </span>
                  <h1 class="text-4xl lg:text-6xl font-bold leading-tight text-gray-900">
                    Intelligent 
                    <span class="text-accent">Home Appliances</span> 
                    for Modern Living
                  </h1>
                </div>
                
                <p class="text-lg text-white max-w-lg">
                  Transform your home with LG's smart appliances. From AI-powered refrigerators to energy-efficient washers, experience the convenience of connected living with cutting-edge technology.
                </p>
                
                <div class="flex flex-col sm:flex-row gap-4">
                  <button class="px-8 py-4 bg-accent text-white font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200">
                    Explore Smart Home
                  </button>
                  <button class="px-8 py-4 bg-white text-gray-800 font-semibold border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                    View Features
                  </button>
                </div>
                
                <!-- Progress indicators + controls -->
                <div class="flex items-center gap-3 pt-4">
                  <div class="w-16 h-1 bg-gray-300 rounded-full overflow-hidden">
                    <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[0] + '%' }"></div>
                  </div>
                  <div class="w-16 h-1 bg-gray-300 rounded-full overflow-hidden">
                    <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[1] + '%' }"></div>
                  </div>
                  <div class="w-16 h-1 bg-gray-300 rounded-full overflow-hidden">
                    <div class="h-full bg-accent rounded-full transition-all duration-100 ease-linear" :style="{ width: slideProgress[2] + '%' }"></div>
                  </div>

                  <!-- Inline controls -->
                  <div class="flex items-center gap-2 ml-2 z-10">
                    <button
                      type="button"
                      aria-label="Previous slide"
                      class="w-9 h-9 rounded-full flex items-center justify-center bg-gray-900 text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-accent transition"
                      @click="goPrev"
                    >
                      <Icon name="ion:chevron-back" size="18" />
                    </button>
                    <button
                      type="button"
                      aria-label="Pause or play"
                      class="w-9 h-9 rounded-full flex items-center justify-center bg-gray-900 text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-accent transition"
                      @click="toggleAutoplay"
                    >
                      <Icon :name="isPaused ? 'ion:play' : 'ion:pause'" size="16" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next slide"
                      class="w-9 h-9 rounded-full flex items-center justify-center bg-gray-900 text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-accent transition"
                      @click="goNext"
                    >
                      <Icon name="ion:chevron-forward" size="18" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      
    </div>
  </section>
</template>

<script setup lang="ts">
import { Swiper } from 'swiper'
import { Navigation, Pagination, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'

const swiperContainer = ref<HTMLElement>()
const swiper = ref<any>(null)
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
      modules: [Navigation, Autoplay],
      loop: true,
      autoplay: false, // We'll handle autoplay manually
      speed: 800,
      effect: 'slide',
      observer: true, // Enable observer for dynamic content changes
      observeParents: true, // Watch parent elements
      on: {
        slideChange: () => {
          if (swiper.value && typeof swiper.value.realIndex === 'number') {
            currentSlide.value = swiper.value.realIndex
            startProgressAnimation()
          }
        },
        init: () => {
          currentSlide.value = 0
          // Start progress animation after a small delay to ensure everything is ready
          setTimeout(() => {
            startProgressAnimation()
          }, 100)
        },
        resize: () => {
          // Recalculate dimensions when window resizes
          if (swiper.value) {
            swiper.value.update()
          }
        }
      }
    })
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

onUnmounted(() => {
  if (progressInterval.value) {
    clearInterval(progressInterval.value)
  }
  if (swiper.value) {
    swiper.value.destroy(true, true)
  }
})
</script>

<style scoped>
.hero-carousel {
  @apply w-full h-full;
}

.swiper-slide {
  @apply h-[600px] flex items-center;
}


/* Navigation buttons */
/* Remove default overlay nav styles (we use inline controls now) */
:deep(.swiper-button-next),
:deep(.swiper-button-prev) { display: none; }

/* Mobile-first responsive design */
@media (max-width: 1023px) {
  .swiper-slide {
    height: auto;
    min-height: 500px;
    padding: 2rem 0;
  }
  
  .text-4xl {
    font-size: 2.25rem;
    line-height: 2.5rem;
  }
  
  .flex.flex-col {
    flex-direction: column;
  }
  
  .gap-4 > * + * {
    margin-top: 1rem;
  }
  
  :deep(.swiper-button-next),
  :deep(.swiper-button-prev) {
    display: none;
  }
}

@media (max-width: 639px) {
  .text-4xl {
    font-size: 1.875rem;
    line-height: 2.25rem;
  }
  
  .text-lg {
    font-size: 1rem;
    line-height: 1.5rem;
  }
  
  .px-8 {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }
  
  .py-4 {
    padding-top: 0.75rem;
    padding-bottom: 0.75rem;
  }
  
  .gap-8 {
    gap: 1.5rem;
  }
  
  .text-2xl {
    font-size: 1.5rem;
    line-height: 2rem;
  }
  
  .swiper-slide {
    min-height: 400px;
  }
}

/* Large screen optimizations */
@media (min-width: 1024px) {
  .text-6xl {
    font-size: 3.75rem;
    line-height: 1;
  }
  
  .max-w-lg {
    max-width: 32rem;
  }
}
</style>
