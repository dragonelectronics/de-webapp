<script setup lang="ts">
const { scrollToTop } = useHelpers();

const isVisible = ref(false);

const handleScroll = () => {
  isVisible.value = window.scrollY > window.innerHeight;
};

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<template>
  <button
    v-show="isVisible"
    type="button"
    aria-label="Back to top"
    class="fixed bottom-40 right-[1.2rem] md:bottom-24 md:right-[1.8rem] z-50 w-12 h-12 rounded-full bg-white/70 text-gray-700 shadow-md border border-gray-200/50 hover:bg-white/90 hover:text-gray-900 hover:scale-110 transition-all duration-300 flex items-center justify-center backdrop-blur-sm"
    @click="scrollToTop"
  >
    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
    </svg>
  </button>
</template>
