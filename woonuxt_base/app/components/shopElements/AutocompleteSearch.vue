<script setup>
const { 
  getSearchQuery, 
  setSearchQuery, 
  clearSearchQuery, 
  handleSearchInput,
  suggestions,
  isLoadingSuggestions,
  showSuggestions,
} = useSearching();

const { t } = useI18n();

const searchQuery = ref(getSearchQuery());
const inputRef = ref(null);
const suggestionsRef = ref(null);

const reset = () => {
  clearSearchQuery();
  searchQuery.value = '';
};

// Handle input changes
const onInput = (event) => {
  const value = event.target.value;
  searchQuery.value = value;
  handleSearchInput(value);
};

// Handle suggestion click
const selectSuggestion = (suggestion) => {
  setSearchQuery(suggestion.name);
  searchQuery.value = suggestion.name;
};

// Handle form submit
const onSubmit = () => {
  setSearchQuery(searchQuery.value);
};

// Format price for display
const formatPrice = (rawPrice) => {
  if (!rawPrice) return '';
  const prices = rawPrice.split(',');
  const maxPrice = Math.max(...prices.map(p => parseFloat(p)));
  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(maxPrice);
  return `Rs${formattedNumber}`;
};

watch(getSearchQuery, (value) => {
  if (!value) reset();
});
</script>

<template>
  <div class="relative flex-1">
    <form @submit.prevent="onSubmit" class="relative flex items-center w-full">
      <Icon name="ion:search-outline" size="20" class="absolute z-10 text-gray-400 transform -translate-y-1/2 pointer-events-none left-3 top-1/2" />
      <input
        ref="inputRef"
        id="search-input"
        v-model="searchQuery"
        type="text"
        :placeholder="t('messages.shop.searchProducts')"
        class="z-0 w-full p-2 pl-10 text-sm text-gray-500 border border-gray-300 rounded-md shadow-inner outline-none bg-gray-50 shadow-gray-200"
        @input="onInput"
        @keydown.enter="onSubmit"
      />
      <button
        v-if="searchQuery"
        type="button"
        class="absolute z-10 flex items-center gap-1 px-2 py-1 text-xs rounded cursor-pointer bg-accent bg-opacity-10 hover:bg-opacity-20 text-accent right-2"
        @click="reset">
        {{ t('messages.general.clear') }}
        <Icon name="ion:close-outline" />
      </button>
    </form>

    <!-- Search Results -->
    <Transition name="fade-slide">
      <div
        v-if="showSuggestions && (suggestions.length > 0 || isLoadingSuggestions)"
        ref="suggestionsRef"
        class="absolute top-full left-0 right-0 z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-96 overflow-y-auto search-results"
      >
        <!-- Loading State -->
        <div v-if="isLoadingSuggestions" class="px-4 py-3 text-sm text-gray-500 flex items-center gap-2">
          <LoadingIcon color="#6b7280" size="16" />
          <span>{{ t('messages.general.loading') }}...</span>
        </div>

        <!-- Results -->
        <div v-else-if="suggestions.length > 0" class="py-1">
          <div
            v-for="suggestion in suggestions.slice(0, 4)"
            :key="suggestion.id"
            class="px-4 py-3 cursor-pointer hover:bg-gray-50 flex items-center gap-3 transition-colors"
            @click="selectSuggestion(suggestion)"
          >
            <!-- Product Image -->
            <div class="flex-shrink-0 w-10 h-10 bg-gray-100 rounded overflow-hidden">
              <img
                v-if="suggestion.image?.sourceUrl"
                :src="suggestion.image.sourceUrl"
                :alt="suggestion.name"
                class="w-full h-full object-cover"
                loading="lazy"
              />
              <div v-else class="w-full h-full bg-gray-200 flex items-center justify-center">
                <Icon name="ion:image-outline" size="16" class="text-gray-400" />
              </div>
            </div>

            <!-- Product Info -->
            <div class="flex-1 min-w-0">
              <div class="text-sm font-medium text-gray-900 truncate">
                {{ suggestion.name }}
              </div>
              <div v-if="suggestion.rawPrice" class="text-xs text-gray-500">
                {{ formatPrice(suggestion.rawPrice) }}
              </div>
            </div>

            <!-- Arrow Icon -->
            <Icon name="ion:arrow-up-outline" size="16" class="text-gray-400 transform rotate-45" />
          </div>
        </div>

        <!-- No Results -->
        <div v-else class="px-4 py-3 text-sm text-gray-500">
          {{ t('messages.shop.noProductsFound.title') }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.2s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(-4px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* Ensure proper dropdown positioning */
.relative {
  position: relative;
  z-index: 1;
}

/* Search results dropdown */
.search-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 9999;
  margin-top: 4px;
}

/* Disable Chrome autocomplete styling */
input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus,
input:-webkit-autofill:active {
  -webkit-box-shadow: 0 0 0 30px white inset !important;
  -webkit-text-fill-color: inherit !important;
  transition: background-color 5000s ease-in-out 0s;
}

/* Custom scrollbar for search results */
.search-results::-webkit-scrollbar {
  width: 8px;
}

.search-results::-webkit-scrollbar-track {
  background: transparent;
}

.search-results::-webkit-scrollbar-thumb {
  background: var(--color-accent);
  border-radius: 4px;
}

.search-results::-webkit-scrollbar-thumb:hover {
  background: var(--color-accent-dark, var(--color-accent));
}
</style> 