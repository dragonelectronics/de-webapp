<script setup>
const { getFilter, setFilter, isFiltersActive } = useFiltering();
const selectedTerms = ref(getFilter('sale') || []);

watch(isFiltersActive, () => {
  // uncheck all radio boxes when filters are cleared
  if (!isFiltersActive.value) selectedTerms.value = [];
});

const toggleSale = () => {
  if (selectedTerms.value.length === 0) {
    selectedTerms.value = [true];
    setFilter('sale', [true]);
  } else {
    selectedTerms.value = [];
    setFilter('sale', []);
  }
};

const isOnSale = computed(() => selectedTerms.value.length > 0);
</script>

<template>
  <div class="flex mt-4 items-center gap-3 py-2">
    <!-- Toggle Switch -->
    <button
      @click="toggleSale"
      :class="[
        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none',
        isOnSale ? 'bg-gray-600' : 'bg-gray-600'
      ]"
      :style="isOnSale ? 'background-color: rgb(254, 0, 0);' : ''"
      :aria-pressed="isOnSale"
      aria-label="Toggle on-sale filter"
    >
      <!-- Toggle Handle -->
      <span
        :class="[
          'inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ease-in-out',
          isOnSale ? 'translate-x-6' : 'translate-x-1'
        ]"
      />
    </button>
    
    <!-- Label -->
    <span class="text-sm font-bold" style="color: rgb(254, 0, 0); letter-spacing: 0.75px;">PROMO ONLY</span>
  </div>
</template>
