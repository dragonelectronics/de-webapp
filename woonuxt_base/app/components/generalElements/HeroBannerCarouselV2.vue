<template>
  <section class="relative bg-white">
    <div class="container mx-auto px-4 py-8">
      <div class="flex flex-col min-[1024px]:flex-row gap-6 min-[1024px]:gap-2">
        <!-- Left Side - Carousel (50% width) -->
        <div class="w-full min-[1024px]:w-1/2 relative flex flex-col min-[1024px]:min-h-0">
          <div
            class="swiper carousel-v2 overflow-hidden border-2 border-black"
            :class="hasMultipleSlides ? 'carousel-v2--with-controls rounded-t-[60px]' : 'carousel-v2--single rounded-[60px]'"
            ref="swiperContainer"
          >
            <div class="swiper-wrapper">
              <div
                v-for="slide in heroSlides"
                :key="slide.id"
                class="swiper-slide relative"
              >
                <div
                  class="absolute inset-0 bg-cover bg-center bg-no-repeat"
                  :style="{ backgroundImage: `url('${slide.image}')` }"
                />
                <NuxtLink
                  :to="slide.to"
                  :aria-label="slide.ariaLabel"
                  :target="isExternalLink(slide.to) ? '_blank' : undefined"
                  :rel="isExternalLink(slide.to) ? 'noopener noreferrer' : undefined"
                  class="absolute inset-0 z-10 flex flex-col justify-end focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  @click="onPromotionClick(slide)"
                >
                  <div class="flex items-end justify-between gap-3 sm:gap-4 px-5 py-5 sm:px-8 sm:py-6">
                    <h4 class="text-sm sm:text-base md:text-lg font-semibold text-white drop-shadow-md max-w-[60%] leading-snug">
                      {{ slide.paragraph }}
                    </h4>
                    <!-- <span
                      class="shrink-0 px-4 py-2 sm:px-6 sm:py-3 bg-accent text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200"
                    >
                      {{ slide.buttonText }}
                    </span> -->
                  </div>
                </NuxtLink>
              </div>
            </div>
          </div>
          
          <!-- Fixed Controls Bar (hidden when only one slide) -->
          <div v-if="hasMultipleSlides" class="bg-black rounded-b-[60px] px-8 py-8">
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

        <!-- Right Side - Callout Cards (50% width) — heights follow image aspect ratios -->
        <div class="w-full min-[1024px]:w-1/2 flex flex-col gap-6">

                    <!-- Bottom right: taller asset — same horizontal inset as top callout -->
                    <div class="mx-4 relative overflow-hidden rounded-[1rem] md:rounded-[3rem] border-2 border-red-500">
            <NuxtLink
              :to="sideCallouts.bottom.to"
              :aria-label="sideCallouts.bottom.ariaLabel"
              :target="isExternalLink(sideCallouts.bottom.to) ? '_blank' : undefined"
              :rel="isExternalLink(sideCallouts.bottom.to) ? 'noopener noreferrer' : undefined"
              class="relative block hover:opacity-90 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              @click="onPromotionClick(sideCallouts.bottom)"
            >
              <img
                :src="sideCallouts.bottom.image"
                :alt="sideCallouts.bottom.ariaLabel"
                loading="lazy"
                decoding="async"
                class="w-full h-auto block"
              >
              <!-- <span
                class="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 px-4 py-2 sm:px-6 sm:py-3 bg-accent text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200"
              >
                {{ sideCallouts.bottom.buttonText }}
              </span> -->
            </NuxtLink>
          </div>

          <!-- Top right: shorter landscape asset -->
          <div class="mx-4 relative overflow-hidden rounded-[1rem] md:rounded-[3rem] border-2 border-red-500">
            <NuxtLink
              :to="sideCallouts.top.to"
              :aria-label="sideCallouts.top.ariaLabel"
              :target="isExternalLink(sideCallouts.top.to) ? '_blank' : undefined"
              :rel="isExternalLink(sideCallouts.top.to) ? 'noopener noreferrer' : undefined"
              class="relative block focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              @click="onPromotionClick(sideCallouts.top)"
            >
              <img
                :src="sideCallouts.top.image"
                :alt="sideCallouts.top.ariaLabel"
                loading="lazy"
                decoding="async"
                class="w-full h-auto block"
              >
              <!-- <span
                class="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 px-4 py-2 sm:px-6 sm:py-3 bg-transparent border-2 border-white text-white text-sm sm:text-base font-semibold rounded-lg transition-colors duration-200 hover:bg-white/20"
              >
                {{ sideCallouts.top.buttonText }}
              </span> -->
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { usePromotionTracking, type PromotionPayload } from '~/composables/usePromotionTracking'

type HeroPromotion = {
  id: string
  name: string
  creative_slot: string
  image: string
  to: string
  ariaLabel: string
  paragraph?: string
  buttonText?: string
}

/** Add more slides here when management requests additional carousel banners. */
const heroSlides: HeroPromotion[] = [
{
    id: 'hero-wash-tower-slide-1',
    name: 'LG WashTower™ 12Kg Washer | 10Kg Dryer W4W8BVPKZHM',
    creative_slot: 'hero_carousel_slide_1',
    image: '/images/hero/after_aug/washtower_carousel2.webp',
    to: '/washing-machine-dryer/lg-12kg-washer-10kg-dryer-w4w8bvpkzhm',
    ariaLabel: 'LG WashTower™ 12Kg Washer | 10Kg Dryer W4W8BVPKZHM',
    // paragraph: 'Juicy Inside Crispy Outside. Cooks 4 times faster than a traditional oven',
    // buttonText: 'Shop now',
  },
{
    id: 'hero-wash-tower-slide-2',
    name: 'LG WashTower™ 12Kg Washer | 10Kg Dryer W4W8BVPKZHM',
    creative_slot: 'hero_carousel_slide_2',
    image: '/images/hero/after_aug/washtower_carousel.webp',
    to: '/washing-machine-dryer/lg-12kg-washer-10kg-dryer-w4w8bvpkzhm',
    ariaLabel: 'LG WashTower™ 12Kg Washer | 10Kg Dryer W4W8BVPKZHM',
    // paragraph: 'Control your vacuum directly from the handle for easy operation',
    // buttonText: 'Shop now',
  },
{
    id: 'hero-refrigerator-gc-x22ffqws-slide-3',
    name: 'LG InstaView™ French Door [Door-in-Door™] 4 Door Refrigerator 508L Net Capacity',
    creative_slot: 'hero_carousel_slide_3',
    image: '/images/hero/after_aug/GC-X22FFQWS.webp',
    to: '/refrigerator-freezer/instaview-french-door-door-in-door-508l-net-capacity-4-door-refrigerator-gc-x22ffqws',
    ariaLabel: 'LG InstaView™ French Door [Door-in-Door™] 4 Door Refrigerator 508L Net Capacity',
    // paragraph: 'Enjoy vivid colors and exceptional clarity with LG QNED’s Dynamic QNED Color, certified for 100% Color Volume.',
    // buttonText: 'Shop now',
  },

]

/** Edit `to` values for the right-side callout banners. */
const sideCallouts = {
  top: {
    id: 'hero-crt-bottom-right',
    name: 'Whatsapp Customer Relationship Team',
    creative_slot: 'hero_top_right',
    image: '/images/hero/after_aug/CRT_Web-Banner-2026-WEB-FORMAT-2.webp',
    to: 'https://api.whatsapp.com/send/?phone=23052881888&text&type=phone_number&app_absent=0',
    ariaLabel: 'Whatsapp Customer Relationship Team',
    // buttonText: 'Shop now',
  },
  bottom: {
    id: 'hero-ac-servicing-top-right',
    name: 'Air Conditioner Servicing',
    creative_slot: 'hero_top_right',
    image: '/images/hero/after_aug/Web-Thumbnail-How-to-activate-auto-clean-mode.webp',
    to: 'https://youtu.be/m_jAQyTtAbc?si=cOiw3N21Fw4olpqZ',
    ariaLabel: 'Air Conditioner Servicing In-Home Service',
    // buttonText: 'Buy Now',
  },
} satisfies { top: HeroPromotion; bottom: HeroPromotion }

const isExternalLink = (url: string) => url.startsWith('http')

const hasMultipleSlides = heroSlides.length > 1

const { trackPromotionView, trackPromotionClick, LOCATION_HOMEPAGE_HERO_V2 } = usePromotionTracking()
const lastViewedSlideIndex = ref(-1)

const toPromotionPayload = (promo: HeroPromotion): PromotionPayload => ({
  promotion_id: promo.id,
  promotion_name: promo.name,
  creative_name: promo.image.split('/').pop() ?? promo.id,
  creative_slot: promo.creative_slot,
  location_id: LOCATION_HOMEPAGE_HERO_V2,
})

const onPromotionClick = (promo: HeroPromotion) => {
  trackPromotionClick(toPromotionPayload(promo))
}

const trackSlideView = (index: number) => {
  if (index === lastViewedSlideIndex.value) return
  lastViewedSlideIndex.value = index
  const slide = heroSlides[index]
  if (slide) trackPromotionView(toPromotionPayload(slide))
}

const trackStaticBannerViews = () => {
  trackPromotionView(toPromotionPayload(sideCallouts.top))
  trackPromotionView(toPromotionPayload(sideCallouts.bottom))
}

const swiperContainer = ref<HTMLElement>()
const swiper = ref<any>(null)
const swiperId = ref<string>('')
const isPaused = ref(false)
const slideCount = ref(0)
const slideProgress = ref<number[]>([])
const currentSlide = ref(0)
const progressInterval = ref<any>(null)

const startProgressAnimation = () => {
  if (!hasMultipleSlides) return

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
    loop: heroSlides.length > 1,
    autoplay: false,
    speed: 800,
    effect: 'slide',
    on: {
      slideChange: () => {
        if (swiper.value && typeof swiper.value.realIndex === 'number') {
          currentSlide.value = swiper.value.realIndex
          trackSlideView(swiper.value.realIndex)
          startProgressAnimation()
        }
      },
      init: () => {
        currentSlide.value = 0
        trackSlideView(0)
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
    trackStaticBannerViews()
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
}

.carousel-v2--with-controls {
  height: 88%;
}

.carousel-v2--single {
  @apply flex-1 min-h-0;
}

@media (min-width: 1024px) {
  .carousel-v2--single,
  .carousel-v2--single .swiper-wrapper,
  .carousel-v2--single .swiper-slide {
    height: 100%;
  }

  .carousel-v2--single .swiper-slide {
    min-height: 0;
  }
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
