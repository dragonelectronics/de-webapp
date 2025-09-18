<template>
  <section class="relative min-h-[600px] bg-white">
    <div class="swiper hero-carousel" ref="swiperContainer">
      <div class="swiper-wrapper">
        <!-- Slide 1: LG Innovation Days -->
        <div class="swiper-slide">
          <div class="container mx-auto px-4 h-full flex items-center">
            <div class="grid lg:grid-cols-2 gap-12 items-center w-full">
              <!-- Left Panel - Text Content -->
              <div class="space-y-6">
                <div class="space-y-2">
                  <span class="text-accent font-semibold tracking-wide uppercase text-sm">
                    LG INNOVATION DAYS
                  </span>
                  <h1 class="text-4xl lg:text-6xl font-bold leading-tight text-gray-900">
                    One event, endless innovation—
                    <span class="text-accent">Save up to $2,000</span>
                  </h1>
                </div>
                
                <p class="text-lg text-gray-600 max-w-lg">
                  Celebrate technology with LG's most advanced home appliances. For the first time ever, get double the savings during our Buy More, Save More Event—now including top home electronics and OLED TVs.
                </p>
                
                <div class="flex flex-col sm:flex-row gap-4">
                  <button class="px-8 py-4 bg-accent text-white font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200">
                    Shop Now
                  </button>
                  <button class="px-8 py-4 bg-white text-gray-800 font-semibold border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                    Learn More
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
              
              <!-- Right Panel - Products -->
              <div class="relative">
                <div class="absolute inset-0 bg-gradient-to-br from-red-900 via-purple-900 to-red-800 rounded-2xl transform rotate-3 opacity-90"></div>
                <div class="relative z-10 w-full h-[500px] rounded-2xl overflow-hidden flex items-center justify-center">
                  <!-- Circuit pattern background -->
                  <div class="absolute inset-0 opacity-20">
                    <div class="w-full h-full bg-gradient-to-br from-orange-400/30 to-red-500/30"></div>
                  </div>
                  
                  <!-- Large title -->
                  <div class="absolute top-8 right-8 text-white">
                    <div class="text-6xl font-bold leading-none">
                      <div>INNOVATION</div>
                      <div>DAYS</div>
                    </div>
                  </div>
                  
                  <!-- Products showcase -->
                  <div class="relative z-10 flex items-center justify-center space-x-4">
                    <!-- Washer/Dryer -->
                    <div class="w-16 h-24 bg-gray-800 rounded-lg shadow-lg"></div>
                    
                    <!-- Kitchen appliances -->
                    <div class="space-y-2">
                      <div class="w-20 h-12 bg-gray-800 rounded"></div>
                      <div class="w-20 h-16 bg-gray-300 rounded"></div>
                    </div>
                    
                    <!-- Refrigerator -->
                    <div class="w-16 h-32 bg-gray-300 rounded-lg shadow-lg relative">
                      <div class="absolute right-0 top-4 w-6 h-24 bg-gray-400 rounded-l-lg"></div>
                    </div>
                    
                    <!-- TV -->
                    <div class="w-24 h-16 bg-black rounded-lg shadow-lg relative">
                      <div class="absolute inset-1 bg-gradient-to-br from-purple-500 to-orange-400 rounded"></div>
                    </div>
                    
                    <!-- Monitor -->
                    <div class="w-20 h-12 bg-white rounded-lg shadow-lg relative">
                      <div class="absolute inset-1 bg-gradient-to-br from-blue-400 to-green-400 rounded grid grid-cols-3 gap-1 p-1">
                        <div class="bg-white rounded-sm"></div>
                        <div class="bg-white rounded-sm"></div>
                        <div class="bg-white rounded-sm"></div>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Award badge -->
                  <div class="absolute bottom-8 left-8 bg-white/10 backdrop-blur-sm border-2 border-accent p-4 rounded-lg">
                    <div class="text-white text-center">
                      <div class="flex justify-center mb-2">
                        <span class="text-yellow-400">★★★★★</span>
                      </div>
                      <div class="text-xs font-semibold">AMERICA'S MOST</div>
                      <div class="text-lg font-bold">RELIABLE</div>
                      <div class="text-xs font-semibold">LINE OF APPLIANCES</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Slide 2: OLED TV Focus -->
        <div class="swiper-slide">
          <div class="container mx-auto px-4 h-full flex items-center">
            <div class="grid lg:grid-cols-2 gap-12 items-center w-full">
              <!-- Left Panel - Text Content -->
              <div class="space-y-6">
                <div class="space-y-2">
                  <span class="text-accent font-semibold tracking-wide uppercase text-sm">
                    OLED Technology
                  </span>
                  <h1 class="text-4xl lg:text-6xl font-bold leading-tight text-gray-900">
                    Experience 
                    <span class="text-accent">Perfect Black</span> 
                    & Infinite Contrast
                  </h1>
                </div>
                
                <p class="text-lg text-gray-600 max-w-lg">
                  Discover the future of television with LG's OLED evo AI technology. Self-lit pixels deliver perfect blacks, infinite contrast, and stunning color accuracy for an unparalleled viewing experience.
                </p>
                
                <div class="flex flex-col sm:flex-row gap-4">
                  <button class="px-8 py-4 bg-accent text-white font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200">
                    Shop OLED TVs
                  </button>
                  <button class="px-8 py-4 bg-white text-gray-800 font-semibold border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                    Compare Models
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
              
              <!-- Right Panel - OLED TV -->
              <div class="relative">
                <div class="absolute inset-0 bg-gradient-to-br from-gray-900 via-black to-gray-800 rounded-2xl transform rotate-3"></div>
                <div class="relative z-10 w-full h-[500px] rounded-2xl overflow-hidden flex items-center justify-center">
                  <!-- TV Display -->
                  <div class="w-80 h-48 bg-black rounded-lg shadow-2xl relative">
                    <div class="absolute inset-2 bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 rounded flex items-center justify-center">
                      <div class="text-white text-center">
                        <div class="text-2xl font-bold mb-2">OLED evo AI</div>
                        <div class="text-sm opacity-80">Perfect Black Technology</div>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Floating elements -->
                  <div class="absolute top-8 right-8 text-white">
                    <div class="text-4xl font-bold">OLED</div>
                    <div class="text-sm opacity-80">Self-lit Pixels</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Slide 3: Smart Home Appliances -->
        <div class="swiper-slide">
          <div class="container mx-auto px-4 h-full flex items-center">
            <div class="grid lg:grid-cols-2 gap-12 items-center w-full">
              <!-- Left Panel - Text Content -->
              <div class="space-y-6">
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
                
                <p class="text-lg text-gray-600 max-w-lg">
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
              
              <!-- Right Panel - Smart Appliances -->
              <div class="relative">
                <div class="absolute inset-0 bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-800 rounded-2xl transform rotate-3"></div>
                <div class="relative z-10 w-full h-[500px] rounded-2xl overflow-hidden flex items-center justify-center">
                  <!-- Smart appliances grid -->
                  <div class="grid grid-cols-2 gap-4">
                    <!-- Smart Fridge -->
                    <div class="w-24 h-32 bg-gray-300 rounded-lg shadow-lg relative">
                      <div class="absolute inset-1 bg-gradient-to-br from-blue-400 to-cyan-400 rounded flex items-center justify-center">
                        <div class="text-white text-xs font-bold text-center">AI<br/>FRIDGE</div>
                      </div>
                    </div>
                    
                    <!-- Smart Washer -->
                    <div class="w-24 h-32 bg-gray-800 rounded-lg shadow-lg relative">
                      <div class="absolute inset-1 bg-gradient-to-br from-green-400 to-emerald-400 rounded flex items-center justify-center">
                        <div class="text-white text-xs font-bold text-center">SMART<br/>WASH</div>
                      </div>
                    </div>
                    
                    <!-- Smart Oven -->
                    <div class="w-24 h-24 bg-gray-300 rounded-lg shadow-lg relative">
                      <div class="absolute inset-1 bg-gradient-to-br from-orange-400 to-red-400 rounded flex items-center justify-center">
                        <div class="text-white text-xs font-bold text-center">AI<br/>OVEN</div>
                      </div>
                    </div>
                    
                    <!-- Smart Dishwasher -->
                    <div class="w-24 h-24 bg-gray-800 rounded-lg shadow-lg relative">
                      <div class="absolute inset-1 bg-gradient-to-br from-purple-400 to-pink-400 rounded flex items-center justify-center">
                        <div class="text-white text-xs font-bold text-center">SMART<br/>WASH</div>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Smart home indicator -->
                  <div class="absolute top-8 right-8 text-white">
                    <div class="text-4xl font-bold">SMART</div>
                    <div class="text-sm opacity-80">Connected Living</div>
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
  
  if (swiperContainer.value) {
    swiper.value = new Swiper(swiperContainer.value, {
      modules: [Navigation, Autoplay],
      loop: true,
      autoplay: false, // We'll handle autoplay manually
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
          // Start progress animation after a small delay to ensure everything is ready
          setTimeout(() => {
            startProgressAnimation()
          }, 100)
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
