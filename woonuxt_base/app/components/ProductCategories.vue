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
          class="overflow-hidden touch-pan-y select-none"
          :class="isDragging ? 'cursor-grabbing' : 'cursor-default'"
          @pointerdown="startDrag"
          @pointermove="onDrag"
          @pointerup="endDrag"
          @pointercancel="endDrag"
        >
          <!-- Carousel Track -->
          <div
            class="flex ease-in-out"
            :class="isDragging ? '' : 'transition-transform duration-300'"
            :style="{
              transform: `translateX(calc(-${currentSlide * 100}% + ${dragOffset}px))`
            }"
          >
            <!-- Slides -->
            <div
              v-for="(slide, slideIndex) in slides"
              :key="slideIndex"
              class="w-full flex-shrink-0 flex justify-center"
            >
              <div
                class="flex gap-3 md:gap-4 lg:gap-6 justify-center px-2"
              >
                <!-- Category Card -->
                <NuxtLink
                  v-for="(category, index) in slide"
                  :key="index"
                  :to="category.slug"
                  @click="handleCategoryClick"
                  class="bg-white rounded-lg shadow-sm p-2 md:p-3 lg:p-4 hover:shadow-md transition-all duration-300 cursor-pointer hover:-translate-y-1 w-24 sm:w-32 md:w-40 lg:w-48 block"
                >
                  <!-- Image -->
                  <div
                    class="aspect-square mb-2 md:mb-3 lg:mb-4 overflow-hidden rounded-lg"
                  >
                    <img
                      :src="category.image"
                      :alt="category.title"
                      draggable="false"
                      class="w-full h-full object-contain pointer-events-none select-none"
                    />
                  </div>

                  <!-- Title -->
                  <h3
                    class="text-center font-medium text-gray-900 text-xs sm:text-sm md:text-base pointer-events-none"
                  >
                    {{ category.title }}
                  </h3>
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>

        <!-- Navigation -->
        <div
          class="flex items-center justify-center mt-6 md:mt-8 gap-3 md:gap-4"
        >
          <!-- Previous -->
          <button
            type="button"
            @click="previousSlide"
            :disabled="currentSlide === 0"
            aria-label="Previous slide"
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

          <!-- Dots -->
          <div class="flex gap-1.5 md:gap-2">
            <button
              v-for="(_, index) in slides"
              :key="index"
              type="button"
              @click="currentSlide = index"
              :aria-label="`Go to slide ${index + 1}`"
              :class="[
                'w-1.5 h-1.5 md:w-2 md:h-2 rounded-full transition-colors',
                currentSlide === index
                  ? 'bg-gray-600'
                  : 'bg-gray-300'
              ]"
            />
          </div>

          <!-- Next -->
          <button
            type="button"
            @click="nextSlide"
            :disabled="currentSlide === slides.length - 1"
            aria-label="Next slide"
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
import {
  ref,
  computed,
  onMounted,
  onUnmounted
} from 'vue';

const categories = [
  {
    title: 'TV',
    image: '/images/categories/plpselect-oledtvs-v3.avif',
    slug: '/tv'
  },
  {
    title: 'Air Conditioner',
    image: '/images/categories/plpselect-airconditioner.avif',
    slug: '/menu-aircon'
  },
  {
    title: 'Refrigerator',
    image: '/images/categories/plpselect-refrigerators.avif',
    slug: '/refrigerator-freezer'
  },
  {
    title: 'Laundry',
    image: '/images/categories/plpselect-laundry.avif',
    slug: '/washing-machine-dryer'
  },
  {
    title: 'Dishwasher',
    image: '/images/categories/plpselect-dishwashers.avif',
    slug: '/dishwashers'
  },
  {
    title: 'Vacuum Cleaner',
    image: '/images/categories/plpselect-vacuums.avif',
    slug: '/vacuum-cleaner'
  },
  {
    title: 'Microwave',
    image: '/images/categories/plpselect-mircowave.avif',
    slug: '/microwave'
  },
  {
    title: 'Cooking',
    image: '/images/categories/plpselect-cooking.avif',
    slug: '/cooker'
  },
  {
    title: 'Steam Clothing Care',
    image: '/images/categories/plpselect-styler.avif',
    slug: '/steam-clothing-care'
  },
  {
    title: 'Soundbar',
    image: '/images/categories/plpselect-soundbars.avif',
    slug: '/audio'
  }
];

/* ---------------------------------
   Carousel
--------------------------------- */

const currentSlide = ref(0);
const windowWidth = ref(0);

/* ---------------------------------
   Drag / Swipe
--------------------------------- */

const isDragging = ref(false);

const pointerDown = ref(false);

const dragStartX = ref(0);

const dragOffset = ref(0);

const wasDragged = ref(false);

const DRAG_THRESHOLD = 15;

const SWIPE_THRESHOLD = 50;

/* ---------------------------------
   Responsive Items
--------------------------------- */

const itemsPerSlide = computed(() => {
  if (windowWidth.value < 640) {
    return 3;
  }

  if (windowWidth.value < 768) {
    return 3;
  }

  if (windowWidth.value < 1024) {
    return 4;
  }

  return 5;
});

/* ---------------------------------
   Create Slides
--------------------------------- */

const slides = computed(() => {
  const result = [];

  for (
    let i = 0;
    i < categories.length;
    i += itemsPerSlide.value
  ) {
    result.push(
      categories.slice(
        i,
        i + itemsPerSlide.value
      )
    );
  }

  return result;
});

/* ---------------------------------
   Navigation
--------------------------------- */

const nextSlide = () => {
  if (
    currentSlide.value <
    slides.value.length - 1
  ) {
    currentSlide.value++;
  }
};

const previousSlide = () => {
  if (currentSlide.value > 0) {
    currentSlide.value--;
  }
};

/* ---------------------------------
   Pointer Down
--------------------------------- */

const startDrag = (
  event: PointerEvent
) => {
  pointerDown.value = true;

  isDragging.value = false;

  wasDragged.value = false;

  dragStartX.value = event.clientX;

  dragOffset.value = 0;

  /*
   * IMPORTANT:
   *
   * Do NOT use setPointerCapture here.
   *
   * Otherwise NuxtLink cannot receive
   * a normal click properly.
   */
};

/* ---------------------------------
   Pointer Move
--------------------------------- */

const onDrag = (
  event: PointerEvent
) => {
  if (!pointerDown.value) {
    return;
  }

  const movement =
    event.clientX -
    dragStartX.value;

  /*
   * Do nothing until the user moves
   * far enough horizontally.
   *
   * This allows normal card clicks.
   */
  if (
    !isDragging.value &&
    Math.abs(movement) <
      DRAG_THRESHOLD
  ) {
    return;
  }

  /*
   * User is now actually dragging
   */
  if (!isDragging.value) {
    isDragging.value = true;

    wasDragged.value = true;

    /*
     * Only capture pointer AFTER
     * drag has been detected.
     */
    const element =
      event.currentTarget as HTMLElement;

    if (
      element.setPointerCapture &&
      !element.hasPointerCapture(
        event.pointerId
      )
    ) {
      element.setPointerCapture(
        event.pointerId
      );
    }
  }

  dragOffset.value = movement;

  /*
   * Resistance at beginning/end
   */
  if (
    currentSlide.value === 0 &&
    movement > 0
  ) {
    dragOffset.value =
      movement * 0.35;
  }

  if (
    currentSlide.value ===
      slides.value.length - 1 &&
    movement < 0
  ) {
    dragOffset.value =
      movement * 0.35;
  }
};

/* ---------------------------------
   Pointer Up
--------------------------------- */

const endDrag = () => {
  if (!pointerDown.value) {
    return;
  }

  pointerDown.value = false;

  /*
   * Normal click
   *
   * Don't interfere with NuxtLink.
   */
  if (!isDragging.value) {
    dragOffset.value = 0;

    return;
  }

  /*
   * Swipe left
   */
  if (
    dragOffset.value <
    -SWIPE_THRESHOLD
  ) {
    nextSlide();
  }

  /*
   * Swipe right
   */
  else if (
    dragOffset.value >
    SWIPE_THRESHOLD
  ) {
    previousSlide();
  }

  isDragging.value = false;

  dragOffset.value = 0;

  /*
   * Keep this true until the click
   * generated after pointerup occurs.
   */
  setTimeout(() => {
    wasDragged.value = false;
  }, 100);
};

/* ---------------------------------
   Category Click
--------------------------------- */

const handleCategoryClick = (
  event: MouseEvent
) => {
  /*
   * Only block link when there
   * was an actual drag/swipe.
   */
  if (wasDragged.value) {
    event.preventDefault();

    event.stopPropagation();
  }
};

/* ---------------------------------
   Resize
--------------------------------- */

const handleResize = () => {
  windowWidth.value =
    window.innerWidth;

  if (
    currentSlide.value >
    slides.value.length - 1
  ) {
    currentSlide.value =
      Math.max(
        slides.value.length - 1,
        0
      );
  }
};

onMounted(() => {
  windowWidth.value =
    window.innerWidth;

  window.addEventListener(
    'resize',
    handleResize
  );
});

onUnmounted(() => {
  window.removeEventListener(
    'resize',
    handleResize
  );
});
</script>

<style scoped>
.aspect-square {
  aspect-ratio: 1 / 1;
}
</style>