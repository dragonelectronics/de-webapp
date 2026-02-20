<template>
  <div>
    <!-- Fixed aspect-ratio container prevents layout jump when switching gallery images. Native img to avoid NuxtImg proxy/placeholder grey overlay. -->
    <div class="aspect-square w-full rounded-xl overflow-hidden">
      <img
        class="rounded-xl object-contain w-full h-full"
        :src="imageToShow.sourceUrl || FALLBACK_IMG"
        :alt="imageToShow.altText || node.name"
        :title="imageToShow.title || node.name"
        fetchpriority="high"
        loading="eager" />
    </div>
    <div v-if="gallery.nodes.length" class="my-4 max-w-full">
      <div class="flex items-center gap-3">
        <!-- Left arrow -->
        <div class="swiper-button-prev gallery-nav-prev flex-shrink-0"></div>
        
        <!-- Carousel container -->
        <div class="flex-1 overflow-hidden">
          <Swiper
            :modules="[Navigation]"
            :space-between="8"
            :slides-per-view="3"
            :breakpoints="{
              640: { slidesPerView: 4 },
              768: { slidesPerView: 5 }
            }"
            :centered-slides="false"
            :grab-cursor="true"
            :allow-touch-move="true"
            :navigation="{
              nextEl: '.gallery-nav-next',
              prevEl: '.gallery-nav-prev'
            }"
            :lazy="true"
            :preload-images="false"
            :watch-slides-progress="true"
            class="gallery-swiper"
          >
            <SwiperSlide 
              v-for="galleryImg in galleryImages" 
              :key="galleryImg.databaseId"
              class="gallery-slide"
            >
              <img
                class="cursor-pointer rounded-xl transition-all duration-200 swiper-lazy object-cover w-full h-full"
                :class="imageToShow.databaseId === galleryImg.databaseId ? 'border-2 border-accent' : 'border-2 border-transparent'"
                :src="galleryImg.sourceUrl"
                :alt="galleryImg.altText || node.name"
                :title="galleryImg.title || node.name"
                loading="lazy"
                width="160"
                height="160"
                @click="changeImage(galleryImg)" />
              <div class="swiper-lazy-preloader"></div>
            </SwiperSlide>
          </Swiper>
        </div>
        
        <!-- Right arrow -->
        <div class="swiper-button-next gallery-nav-next flex-shrink-0"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Navigation } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'

const { FALLBACK_IMG } = useHelpers();

const props = defineProps({
  mainImage: { type: Object, required: true },
  gallery: { type: Object, required: true },
  node: { type: Object as PropType<Product | Variation>, required: true },
  activeVariation: { type: Object, required: false },
});

const primaryImage = computed(() => ({
  sourceUrl: props.mainImage.sourceUrl || FALLBACK_IMG,
  title: props.mainImage.title,
  altText: props.mainImage.altText,
  databaseId: props.mainImage.databaseId,
}));

const imageToShow = ref(primaryImage.value);

const galleryImages = computed(() => {
  // Add the primary image to the start of the gallery and remove duplicates
  return [primaryImage.value, ...props.gallery.nodes].filter((img, index, self) => index === self.findIndex((t) => t?.databaseId === img?.databaseId));
});

const changeImage = (image: any) => {
  if (image) imageToShow.value = image;
};

watch(
  () => props.activeVariation,
  (newVal) => {
    if (newVal?.image) {
      const foundImage = galleryImages.value.find((img) => img.databaseId === newVal.image?.databaseId);
      if (foundImage) imageToShow.value = foundImage;
    }
  },
);

</script>

<style scoped>
.gallery-swiper {
  width: 100% !important;
  max-width: 100% !important;
  overflow: hidden !important;
  position: relative;
}

.gallery-swiper :deep(.swiper-wrapper) {
  width: 100% !important;
  max-width: 100% !important;
}

.gallery-slide {
  width: 72px !important;
  flex-shrink: 0 !important;
  max-width: 72px !important;
}

.gallery-slide img {
  width: 72px !important;
  height: 72px !important;
  object-fit: cover;
  display: block;
}

/* Custom navigation arrows styling */
.gallery-nav-next,
.gallery-nav-prev {
  color: #c40653 !important;
  background: white !important;
  border-radius: 50% !important;
  width: 40px !important;
  height: 40px !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
  transition: all 0.3s ease !important;
  position: relative !important;
  margin: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  cursor: pointer !important;
  z-index: 10 !important;
}

.gallery-nav-next:hover,
.gallery-nav-prev:hover {
  background: #c40653 !important;
  color: white !important;
  transform: scale(1.1) !important;
}

.gallery-nav-next:after,
.gallery-nav-prev:after {
  font-size: 16px !important;
  font-weight: bold !important;
}

/* Hide arrows on mobile */
@media (max-width: 768px) {
  .gallery-nav-next,
  .gallery-nav-prev {
    display: none !important;
  }
}
</style>
