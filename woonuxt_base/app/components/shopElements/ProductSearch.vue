<script setup>
const { getSearchQuery, setSearchQuery, clearSearchQuery, handleSearchInput, suggestions, showSuggestions, isLoadingSuggestions } = useSearching();
const searchQuery = ref(getSearchQuery());
const searchInput = ref(null);
const inputPosition = ref({ top: 0, left: 0, width: 0, height: 0 });

// Update dropdown position when showing suggestions
watch(showSuggestions, (show) => {
  if (show && searchInput.value) {
    const rect = searchInput.value.getBoundingClientRect();
    inputPosition.value = {
      top: rect.top + window.scrollY,
      left: rect.left,
      width: rect.width,
      height: rect.height
    };
  }
});

const reset = () => {
  clearSearchQuery();
  searchQuery.value = '';
};

// Debounced search for instant suggestions
let searchTimeout: NodeJS.Timeout;
const onSearchInput = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    handleSearchInput(searchQuery.value);
  }, 200); // 200ms delay for optimal UX
};

watch(getSearchQuery, (value) => {
  if (!value) reset();
});
</script>

<template>
  <div class="relative z-[60]"> <!-- Higher than header's z-40 to ensure dropdown appears above -->
    <form class="relative items-center flex-1 -space-x-px rounded-md shadow-sm" @submit.prevent="setSearchQuery(searchQuery)">
      <Icon name="ion:search-outline" size="20" class="absolute z-10 opacity-50 pointer-events-none left-2" />
      <input
        ref="searchInput"
        id="product-search-input"
        v-model="searchQuery"
        type="text"
        :placeholder="$t('messages.shop.searchProducts')"
        class="z-0 inline-flex items-center w-full p-2 pl-10 text-sm text-gray-500 border border-gray-300 rounded-md shadow-inner outline-none bg-gray-50 shadow-gray-200"
        @input="onSearchInput" />
      <button
        v-if="searchQuery"
        class="absolute z-10 flex items-center gap-1 px-2 py-1 text-xs rounded cursor-pointer bg-accent bg-opacity-10 hover:bg-opacity-20 text-accent right-2"
        @click="clearSearchQuery">
        {{ t('messages.shop.clear') }}
        <Icon name="ion:close-outline" />
      </button>
    </form>
    
    <!-- Search Suggestions Dropdown -->
    <div v-if="showSuggestions && suggestions.length > 0" class="fixed z-[9999] w-full bg-white border border-gray-200 rounded-md shadow-lg" :style="{ top: `${inputPosition.top + inputPosition.height}px`, left: `${inputPosition.left}px`, width: `${inputPosition.width}px` }">
      <div v-if="isLoadingSuggestions" class="p-3 text-sm text-gray-500">
        Searching...
      </div>
      <div v-else>
        <NuxtLink 
          v-for="product in suggestions" 
          :key="product.id"
          :to="`/shop/${product.slug}`"
          class="flex items-center p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
          @click="showSuggestions = false">
          <div class="flex-1">
            <div class="font-medium text-sm">{{ product.name }}</div>
            <div v-if="product.salePrice || product.regularPrice" class="text-xs text-gray-500">
              {{ product.salePrice || product.regularPrice }}
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
