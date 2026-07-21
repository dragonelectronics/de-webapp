<template>
  <section class="relative bg-white">
    <div class="container mx-auto px-4 py-8">
      <div class="flex flex-col min-[1024px]:flex-row gap-6 min-[1024px]:gap-2">
        <!-- Left Side - Carousel (50% width) -->
        <div class="w-full min-[1024px]:w-1/2 relative flex flex-col min-[1024px]:min-h-0">
          <div
            class="swiper carousel-v2 overflow-hidden"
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
                  class="absolute inset-0 z-10 block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  @click="onPromotionClick(slide)"
                />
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

        <!-- Right Side - Callout Cards (50% width) -->
        <div class="w-full min-[1024px]:w-1/2 flex flex-col gap-6">
          <!-- Top right: WhatsApp CRT -->
          <div class="mx-4 flex-1 relative overflow-hidden rounded-[1rem] md:rounded-[3rem] min-h-[200px] md:min-h-[250px] min-[1024px]:min-h-[280px]">
            <NuxtLink
              :to="sideCallouts.bounce.to"
              :aria-label="sideCallouts.bounce.ariaLabel"
              :target="isExternalLink(sideCallouts.bounce.to) ? '_blank' : undefined"
              :rel="isExternalLink(sideCallouts.bounce.to) ? 'noopener noreferrer' : undefined"
              class="absolute inset-0 block hover:opacity-90 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              @click="onPromotionClick(sideCallouts.bounce)"
            >
              <img
                :src="sideCallouts.bounce.image"
                :alt="sideCallouts.bounce.ariaLabel"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-contain object-center md:object-cover"
              >
            </NuxtLink>
          </div>

          <!-- Bottom right: CM promo -->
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
              :target="isExternalLink(sideCallouts.microwave.to) ? '_blank' : undefined"
              :rel="isExternalLink(sideCallouts.microwave.to) ? 'noopener noreferrer' : undefined"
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

/** Add more slides here when management requests additional carousel banners. */
const heroSlides: HeroPromotion[] = [
  {
    id: 'hero-whydd-top-left',
    name: 'Why AI DD Video',
    creative_slot: 'hero_top_left',
    image: '/images/hero/new_banners/WHYDD-top-left-unique_v1.webp',
    to: 'https://youtu.be/qKBpQEPnAOY',
    ariaLabel: 'Watch Why AI DD video',
  },
]

/** Edit `to` values for the right-side callout banners. */
const sideCallouts = {
  bounce: {
    id: 'hero-whatsapp-crt-top-right',
    name: 'WhatsApp Customer Relationship Team',
    creative_slot: 'hero_top_right',
    image: '/images/hero/new_banners/Whatsapp_CRT-top-right.webp',
    to: 'https://api.whatsapp.com/send/?phone=23052881888&text&type=phone_number&app_absent=0',
    ariaLabel: 'Chat with our Customer Relationship Team on WhatsApp',
  },
  microwave: {
    id: 'hero-cm-bottom-right',
    name: 'CM Promotion',
    creative_slot: 'hero_bottom_right',
    image: '/images/hero/new_banners/CM-bottom-right.webp',
    to: '/care-maintenance',
    ariaLabel: 'Shop CM promotion',
  },
} satisfies { bounce: HeroPromotion; microwave: HeroPromotion }

const isExternalLink = (url: string) => url.startsWith('http')

const hasMultipleSlides = heroSlides.length > 1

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

