<template>
  <section class="relative bg-white">
    <div class="container mx-auto px-4 py-8">
      <div class="flex flex-col min-[1024px]:flex-row gap-6 min-[1024px]:gap-2">
        <!-- Left Side - Carousel (50% width) -->
        <div class="w-full min-[1024px]:w-1/2 relative">
          <div class="swiper carousel-v2 rounded-t-[60px] overflow-hidden" ref="swiperContainer">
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
                  class="absolute inset-0 z-10 block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  @click="onPromotionClick(slide)"
                />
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
          <!-- Bottom: Rogers Capital Banner -->
          <NuxtLink
            :to="sideCallouts.bounce.to"
            :aria-label="sideCallouts.bounce.ariaLabel"
            class="mx-4 flex-1 relative overflow-hidden block rounded-[3rem] bg-contain bg-center bg-no-repeat bg-[#fcefe9] min-h-[200px] md:min-h-[250px] min-[1024px]:min-h-[280px] hover:opacity-90 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            :style="{ backgroundImage: `url('${sideCallouts.bounce.image}')` }"
            @click="onPromotionClick(sideCallouts.bounce)"
          />

                     <!-- Top: Microwave promo -->
                     <div class="flex-1 relative">
            <Banner
              :image-src="sideCallouts.microwave.image"
              :alt="sideCallouts.microwave.ariaLabel"
              content-position="center"
              vertical-align="bottom"
              text-color="light"
              full-width-content
              paragraph-dark
              content-below-on-mobile
            />
            <NuxtLink
              :to="sideCallouts.microwave.to"
              :aria-label="sideCallouts.microwave.ariaLabel"
              class="absolute inset-0 z-10 block rounded-[3rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
              @click="onPromotionClick(sideCallouts.microwave)"
            />
          </div>
        
        </div>
      </div>

      <!-- Bottom row: 2 promo banners (microwave-style, full container width) -->
      <!-- <div class="grid grid-cols-1 min-[1024px]:grid-cols-2 gap-6 mt-6">
        <div
          v-for="callout in bottomCallouts"
          :key="callout.id"
          class="relative"
        >
          <Banner
            :image-src="callout.image"
            :alt="callout.ariaLabel"
            content-position="center"
            vertical-align="bottom"
            text-color="light"
            full-width-content
            paragraph-dark
            content-below-on-mobile
          />
          <NuxtLink
            :to="callout.to"
            :aria-label="callout.ariaLabel"
            class="absolute inset-0 z-10 block rounded-[3rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            @click="onPromotionClick(callout)"
          />
        </div>
      </div> -->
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
}

/** Edit `to` values to match your real product/category URLs. */
const heroSlides: HeroPromotion[] = [
  {
    id: 'hero-lg-nano-50',
    name: 'LG NANO UHD AI 4K Smart TV 50"',
    creative_slot: 'hero_carousel_slide_1',
    image: '/images/hero/50NU840B6LA_W3.webp',
    to: '/tv/lg-nano-uhd-ai-4k-smart-tv-50-50nu840b6la',
    ariaLabel: 'Shop LG NANO UHD AI 4K Smart TV 50" — LG TV',
  },
  {
    id: 'hero-lg-qned-55',
    name: 'LG QNED MINILED 4K Smart TV 75"',
    creative_slot: 'hero_carousel_slide_2',
    image: '/images/hero/55QNED72B6T_W3.webp',
    to: '/tv/lg-qned-miniled-4k-smart-tv-55-55qned72b6t',
    ariaLabel: 'Shop LG QNED MINILED 4K Smart TV 55" — LG TV',
  },
  {
    id: 'hero-lg-qned-65',
    name: 'LG QNED MINILED 4K Smart TV 65"',
    creative_slot: 'hero_carousel_slide_3',
    image: '/images/hero/65QNED72B6T_W3.webp',
    to: '/tv/lg-qned-miniled-4k-smart-tv-65-65qned72b6t',
    ariaLabel: 'Shop LG QNED MINILED 4K 65" Smart TV — LG TV',
  },
]

/** Edit `to` values for the right-side callout banners. */
const sideCallouts = {
  bounce: {
    id: 'side-bounce',
    name: 'LG XBOOM Portable Wireless Speaker 40W',
    creative_slot: 'side_bounce',
    image: '/images/hero/BOUNCE_W3_V2.webp',
    to: '/audio/lg-2-1ch-40w-xboom-party-speaker-bounce',
    ariaLabel: 'Shop XBOOM Promotion',
  },
  microwave: {
    id: 'side-s95tr',
    name: 'LG Sound Bar 9.1.5 Channel 810W',
    creative_slot: 'side_s95tr',
    image: '/images/hero/S95TR_W3_v2.webp',
    to: '/audio/lg-sound-bar-9-1-5-channel-810w-s95tr',
    ariaLabel: 'LG Sound Bar 9.1.5 Channel 810W',
  },
} satisfies { bounce: HeroPromotion; microwave: HeroPromotion }

/** Edit `to` values for the bottom promo banners (same size/style as microwave). */
// const bottomCallouts: HeroPromotion[] = [
//   {
//     id: 'bottom-bounce',
//     name: 'LG XBOOM Portable Wireless Speaker 40W',
//     creative_slot: 'bottom_bounce',
//     image: '/images/hero/BOUNCE_BIG_2.webp',
//     to: '/audio/lg-2-1ch-40w-xboom-party-speaker-bounce',
//     ariaLabel: 'Shop LG xboom bounce',
//   },
//   {
//     id: 'bottom-s65tr',
//     name: 'LG S65TR Sound Bar',
//     creative_slot: 'bottom_s65tr',
//     image: '/images/hero/S65TR_Big.webp',
//     to: '/audio/sound-bar/lg-5-1-channel-600w-sound-bar-s65tr',
//     ariaLabel: 'Shop LG S65TR Sound Bar',
//   },
// ]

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
  trackPromotionView(toPromotionPayload(sideCallouts.bounce))
  trackPromotionView(toPromotionPayload(sideCallouts.microwave))
  // bottomCallouts.forEach((callout) => trackPromotionView(toPromotionPayload(callout)))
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

