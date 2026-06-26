<script setup lang="ts">
const { compareCount, canCompareNow, lastMessage, clearCompare, dismissBar, isBarVisible } = useCompare();
</script>

<template>
  <ClientOnly>
    <Transition name="compare-bar">
      <div
        v-if="isBarVisible"
        class="fixed bottom-0 inset-x-0 z-40 px-4 pb-4 pointer-events-none"
      >
        <div class="max-w-lg mx-auto pointer-events-auto bg-gray-900 text-white rounded-2xl shadow-2xl px-3 py-3 flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            class="flex-shrink-0 p-1 text-gray-400 hover:text-white transition-colors"
            title="Hide compare bar"
            @click="dismissBar"
          >
            <Icon name="ion:chevron-down" size="20" />
          </button>
          <Icon name="ion:git-compare-outline" size="20" class="flex-shrink-0 text-primary-light hidden sm:block" />
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold truncate">
              {{ compareCount }}/2 selected
            </p>
            <p v-if="lastMessage" class="text-xs text-gray-300 truncate">{{ lastMessage }}</p>
            <p v-else-if="!canCompareNow" class="text-xs text-gray-300">Add one more to compare</p>
          </div>
          <button
            type="button"
            class="flex-shrink-0 text-xs text-gray-300 hover:text-white underline px-1"
            @click="clearCompare"
          >
            Reset
          </button>
          <NuxtLink
            to="/compare"
            class="flex-shrink-0 bg-primary hover:bg-primary-dark text-white text-sm font-bold px-4 py-2 rounded-full transition-colors"
          >
            Compare
          </NuxtLink>
        </div>
      </div>
    </Transition>
  </ClientOnly>
</template>

<style scoped>
.compare-bar-enter-active,
.compare-bar-leave-active {
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.compare-bar-enter-from,
.compare-bar-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
