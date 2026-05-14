<script setup lang="ts">
export interface HomePromoSlide {
  src: string
  alt: string
  /** Optional internal link; omit for non-clickable cards */
  href?: string
}

const props = defineProps<{
  slides: HomePromoSlide[]
}>()

const slides = computed(() => props.slides.slice(0, 3))

const swiperContainer = ref<HTMLElement>()
const paginationEl = ref<HTMLElement>()
const swiper = ref<any>(null)
const swiperId = ref('')

const destroySwiperInstance = () => {
  if (swiperId.value) {
    const { $destroySwiper } = useNuxtApp()
    $destroySwiper(swiperId.value)
    swiperId.value = ''
    swiper.value = null
  }
}

const initializeSwiper = async () => {
  if (!process.client || !swiperContainer.value || swiper.value) return

  await nextTick()
  if (!paginationEl.value) return

  const { $createSwiper } = useNuxtApp()
  const result = await $createSwiper(swiperContainer.value, {
    slidesPerView: 1,
    spaceBetween: 16,
    loop: false,
    navigation: false,
    pagination: {
      el: paginationEl.value,
      clickable: true,
      dynamicBullets: true,
      dynamicMainBullets: 1,
    },
    breakpoints: {
      768: {
        slidesPerView: 3,
        spaceBetween: 24,
        pagination: false,
      },
    },
  })

  if (result && 'swiper' in result && 'id' in result) {
    swiper.value = (result as { swiper: typeof swiper.value }).swiper
    swiperId.value = (result as { id: string }).id
  }
}

onMounted(async () => {
  await initializeSwiper()
})

onUnmounted(() => {
  destroySwiperInstance()
})

const cardClass =
  'block h-full overflow-hidden rounded-2xl md:rounded-3xl bg-white shadow-sm ring-1 ring-gray-200/80 transition-shadow duration-200 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900'
</script>

<template>
  <section v-if="slides.length" class="py-6 md:py-10 bg-white">
    <div class="container mx-auto px-4">
      <div class="relative pb-10 md:pb-0">
        <div ref="swiperContainer" class="swiper w-full">
          <div class="swiper-wrapper">
            <div v-for="(slide, index) in slides" :key="`${slide.src}-${index}`" class="swiper-slide h-auto">
              <NuxtLink v-if="slide.href" :to="slide.href" :class="cardClass">
                <img
                  :src="slide.src"
                  :alt="slide.alt"
                  loading="lazy"
                  decoding="async"
                  class="w-full aspect-[4/3] object-cover"
                >
              </NuxtLink>
              <div v-else :class="cardClass">
                <img
                  :src="slide.src"
                  :alt="slide.alt"
                  loading="lazy"
                  decoding="async"
                  class="w-full aspect-[4/3] object-cover"
                >
              </div>
            </div>
          </div>
        </div>
        <div ref="paginationEl" class="swiper-pagination promo-swiper-pagination md:hidden" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.promo-swiper-pagination {
  position: relative !important;
  bottom: auto !important;
  margin-top: 1rem;
}

.promo-swiper-pagination :deep(.swiper-pagination-bullet) {
  @apply bg-gray-300 opacity-100;
  width: 8px;
  height: 8px;
}

.promo-swiper-pagination :deep(.swiper-pagination-bullet-active) {
  @apply bg-gray-800;
}
</style>
