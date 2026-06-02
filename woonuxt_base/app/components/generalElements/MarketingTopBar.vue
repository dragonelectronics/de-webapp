<script setup lang="ts">
interface Props {
  messages?: string[];
}

const props = withDefaults(defineProps<Props>(), {
  messages: () => [
    "It is strongly recommended to read the Owner's Manual thoroughly before installing or using our products.",
  ]
});

const isVisible = ref(true);
const currentIndex = ref(0);

const hasMessages = computed(() => props.messages.length > 0);
const hasMultipleMessages = computed(() => props.messages.length > 1);
const currentMessage = computed(() => props.messages[currentIndex.value] ?? "");

const showPrevious = () => {
  if (!hasMultipleMessages.value) {
    return;
  }

  currentIndex.value =
    currentIndex.value === 0
      ? props.messages.length - 1
      : currentIndex.value - 1;
};

const showNext = () => {
  if (!hasMultipleMessages.value) {
    return;
  }

  currentIndex.value =
    currentIndex.value === props.messages.length - 1
      ? 0
      : currentIndex.value + 1;
};

const closeTopBar = () => {
  isVisible.value = false;
};
</script>

<template>
  <Transition name="topbar-slide">
    <div
      v-if="isVisible && hasMessages"
      class="w-full text-white"
      style="background-color: #333333;"
      role="region"
      aria-label="Marketing messages"
    >
      <div class="container px-3 sm:px-4">
        <div class="flex min-h-10 items-center gap-2 py-2 text-xs sm:text-sm">
          <p class="flex-1 text-center font-normal leading-snug tracking-[0.01em]">
            {{ currentMessage }}
          </p>

          <div class="ml-auto flex flex-none items-center gap-1">
            <button
              v-if="hasMultipleMessages"
              type="button"
              class="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
              aria-label="Previous message"
              @click="showPrevious"
            >
              <Icon name="ion:chevron-back" size="14" />
            </button>
            <button
              v-if="hasMultipleMessages"
              type="button"
              class="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
              aria-label="Next message"
              @click="showNext"
            >
              <Icon name="ion:chevron-forward" size="14" />
            </button>
            <button
              type="button"
              class="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
              aria-label="Close marketing messages"
              @click="closeTopBar"
            >
              <Icon name="ion:close" size="14" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.topbar-slide-enter-active,
.topbar-slide-leave-active {
  transition: max-height 0.25s ease, opacity 0.2s ease, transform 0.25s ease, padding 0.25s ease;
  overflow: hidden;
}

.topbar-slide-enter-from,
.topbar-slide-leave-to {
  max-height: 0;
  opacity: 0;
  transform: translateY(-100%);
}

.topbar-slide-enter-to,
.topbar-slide-leave-from {
  max-height: 80px;
  opacity: 1;
  transform: translateY(0);
}
</style>
