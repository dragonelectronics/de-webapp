<template>
  <section class="py-16 bg-stone-50">
    <div class="container mx-auto px-4">
      <div class="text-center mb-8 md:mb-12">
        <h2
          class="text-xl md:text-2xl lg:text-3xl font-bold mb-4 text-gray-900 px-4 text-center"
        >
          Shop Premium Appliances and Electronics
        </h2>
      </div>

      <!-- Carousel Container -->
      <div class="relative">
        <!-- Categories Carousel -->
        <div
          class="overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y select-none"
          @pointerdown="startDrag"
          @pointermove="onDrag"
          @pointerup="endDrag"
          @pointercancel="endDrag"
        >
          <div
            class="flex ease-in-out"
            :class="isDragging ? '' : 'transition-transform duration-300'"
            :style="{
              transform: `translateX(calc(-${currentSlide * 100}% + ${dragOffset}px))`
            }"
          >
            <div
              v-for="(slide, slideIndex) in slides"
              :key="slideIndex"
              class="w-full flex-shrink-0 flex justify-center"
            >
              <div class="flex gap-3 md:gap-4 lg:gap-6 justify-center px-2">
                <NuxtLink
                  v-for="(category, index) in slide"
                  :key="index"
                  :to="category.slug"
                  @click="handleCategoryClick"
                  class="bg-white rounded-lg shadow-sm p-2 md:p-3 lg:p-4 hover:shadow-md transition-all duration-300 cursor-pointer hover:-translate-y-1 w-24 sm:w-32 md:w-40 lg:w-48 block"
                >
                  <div
                    class="aspect-square mb-2 md:mb-3 lg:mb-4 overflow-hidden rounded-lg"
                  >
                    <img
                      :src="category.image"
                      :alt="category.title"
                      draggable="false"
                      class="w-full h-full object-contain pointer-events-none"
                    />
                  </div>

                  <h3
                    class="text-center font-medium text-gray-900 text-xs sm:text-sm md:text-base"
                  >
                    {{ category.title }}
                  </h3>
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>

        <!-- Navigation Controls -->
        <div class="flex items-center justify-center mt-6 md:mt-8 gap-3 md:gap-4">
          <!-- Left Arrow -->
          <button
            @click="previousSlide"
            :disabled="currentSlide === 0"
            class="p-1.5 md:p-2 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              class="w-5 h-5 md:w-6 md:h-6 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <!-- Pagination Dots -->
          <div class="flex gap-1.5 md:gap-2">
            <button
              v-for="(slide, index) in slides"
              :key="index"
              @click="currentSlide = index"
              :class="[
                'w-1.5 h-1.5 md:w-2 md:h-2 rounded-full transition-colors',
                currentSlide === index ? 'bg-gray-600' : 'bg-gray-300'
              ]"
            />
          </div>

          <!-- Right Arrow -->
          <button
            @click="nextSlide"
            :disabled="currentSlide === slides.length - 1"
            class="p-1.5 md:p-2 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              class="w-5 h-5 md:w-6 md:h-6 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

// Category data
const categories = [
  {
    title: "TV",
    image: "/images/categories/plpselect-oledtvs-v3.avif",
    slug: "/tv"
  },
  {
    title: "Air Conditioner",
    image: "/images/categories/plpselect-airconditioner.avif",
    slug: "/menu-aircon"
  },
  {
    title: "Refrigerator",
    image: "/images/categories/plpselect-refrigerators.avif",
    slug: "/refrigerator-freezer"
  },
  {
    title: "Laundry",
    image: "/images/categories/plpselect-laundry.avif",
    slug: "/washing-machine-dryer"
  },
  {
    title: "Dishwasher",
    image: "/images/categories/plpselect-dishwashers.avif",
    slug: "/dishwashers"
  },
  {
    title: "Vacuum Cleaner",
    image: "/images/categories/plpselect-vacuums.avif",
    slug: "/vacuum-cleaner"
  },
  {
    title: "Microwave",
    image: "/images/categories/plpselect-mircowave.avif",
    slug: "/microwave"
  },
  {
    title: "Cooking",
    image: "/images/categories/plpselect-cooking.avif",
    slug: "/cooker"
  },
  {
    title: "Steam Clothing Care",
    image: "/images/categories/plpselect-styler.avif",
    slug: "/steam-clothing-care"
  },
  {
    title: "Soundbar",
    image: "/images/categories/plpselect-soundbars.avif",
    slug: "/audio"
  }
];

// Carousel state
const currentSlide = ref(0);
const windowWidth = ref(0);

// Drag / swipe state
const isDragging = ref(false);
const dragStartX = ref(0);
const dragOffset = ref(0);
const wasDragged = ref(false);

const SWIPE_THRESHOLD = 50;

// Responsive items per slide
const itemsPerSlide = computed(() => {
  if (windowWidth.value < 640) return 3;
  if (windowWidth.value < 768) return 3;
  if (windowWidth.value < 1024) return 4;

  return 5;
});

// Split categories into slides
const slides = computed(() => {
  const result = [];

  for (
    let i = 0;
    i < categories.length;
    i += itemsPerSlide.value
  ) {
    result.push(
      categories.slice(i, i + itemsPerSlide.value)
    );
  }

  return result;
});

// Navigation
const nextSlide = () => {
  if (currentSlide.value < slides.value.length - 1) {
    currentSlide.value++;
  }
};

const previousSlide = () => {
  if (currentSlide.value > 0) {
    currentSlide.value--;
  }
};

// Start dragging
const startDrag = (event: PointerEvent) => {
  isDragging.value = true;
  wasDragged.value = false;

  dragStartX.value = event.clientX;
  dragOffset.value = 0;

  (event.currentTarget as HTMLElement)?.setPointerCapture(
    event.pointerId
  );
};

// While dragging
const onDrag = (event: PointerEvent) => {
  if (!isDragging.value) return;

  dragOffset.value = event.clientX - dragStartX.value;

  // Detect actual movement
  if (Math.abs(dragOffset.value) > 5) {
    wasDragged.value = true;
  }

  // Give resistance when dragging past first/last slide
  if (
    (currentSlide.value === 0 && dragOffset.value > 0) ||
    (
      currentSlide.value === slides.value.length - 1 &&
      dragOffset.value < 0
    )
  ) {
    dragOffset.value *= 0.35;
  }
};

// End dragging
const endDrag = () => {
  if (!isDragging.value) return;

  isDragging.value = false;

  if (dragOffset.value < -SWIPE_THRESHOLD) {
    nextSlide();
  } else if (dragOffset.value > SWIPE_THRESHOLD) {
    previousSlide();
  }

  dragOffset.value = 0;
};

// Prevent category opening when user was swiping
const handleCategoryClick = (event: MouseEvent) => {
  if (wasDragged.value) {
    event.preventDefault();
    wasDragged.value = false;
  }
};

// Resize
const handleResize = () => {
  windowWidth.value = window.innerWidth;

  // Prevent currentSlide being outside the available slides
  if (currentSlide.value > slides.value.length - 1) {
    currentSlide.value = slides.value.length - 1;
  }
};

onMounted(() => {
  windowWidth.value = window.innerWidth;
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
.aspect-square {
  aspect-ratio: 1 / 1;
}
</style>