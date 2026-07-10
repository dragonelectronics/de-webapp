<script setup>
import { onClickOutside } from '@vueuse/core';

const { 
  getSearchQuery, 
  clearSearchQuery, 
  handleSearchInput,
  getSearchPageUrl,
  navigateToSearchPage,
  suggestions,
  suggestionTotalCount,
  isLoadingSuggestions,
  showSuggestions,
} = useSearching();

const route = useRoute();
const { t } = useI18n();
const { generateProductUrl } = useHelpers();

const searchQuery = ref(getSearchQuery());
const inputRef = ref(null);
const suggestionsRef = ref(null);
const searchContainerRef = ref(null);

// Close suggestions when clicking outside
onClickOutside(searchContainerRef, () => {
  showSuggestions.value = false;
});

const reset = () => {
  clearSearchQuery();
  searchQuery.value = '';
};

let debounceTimer = null;

// Handle input changes with debounce to avoid firing on every keystroke
const onInput = (event) => {
  const value = event.target.value;
  searchQuery.value = value;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    handleSearchInput(value);
  }, 250);
};

// Handle form submit
const onSubmit = () => {
  const trimmed = searchQuery.value.trim();
  if (!trimmed) return;
  navigateToSearchPage(trimmed);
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
  return `Rs ${formattedNumber}`;
};

// Keep the input in sync with the URL (back/forward navigation, external clear)
watch(
  () => route.query.search,
  (value) => {
    const urlQuery = value || '';
    if (searchQuery.value !== urlQuery) searchQuery.value = urlQuery;
  },
);
</script>

<template>
  <div ref="searchContainerRef" class="relative flex-1">
    <form @submit.prevent="onSubmit" class="relative flex items-center w-full">
      <input
        ref="inputRef"
        id="search-input"
        v-model="searchQuery"
        type="text"
        :placeholder="t('messages.shop.searchProducts')"
        class="z-0 w-full p-4 pr-16 text-sm text-gray-700 border border-gray-200 rounded-full shadow-sm outline-none bg-white focus:border-accent focus:ring-1 focus:ring-accent focus:ring-opacity-50"
        @input="onInput"
        @keydown.enter="onSubmit"
      />
      <button
        type="submit"
        class="absolute z-10 flex items-center justify-center w-10 h-10 rounded-full bg-accent hover:bg-accent-dark transition-colors duration-200 right-2"
      >
        <Icon name="ion:search-outline" size="18" class="text-white" />
      </button>
      <button
        v-if="searchQuery"
        type="button"
        class="absolute z-10 flex items-center gap-1 px-2 py-1 text-xs rounded-full cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-600 right-14"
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
          <NuxtLink
            v-for="suggestion in suggestions"
            :key="suggestion.id"
            :to="generateProductUrl(suggestion)"
            class="px-4 py-3 cursor-pointer hover:bg-gray-50 flex items-center gap-3 transition-colors"
            @click="showSuggestions = false"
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
          </NuxtLink>

          <NuxtLink
            v-if="suggestionTotalCount > suggestions.length"
            :to="getSearchPageUrl(searchQuery)"
            class="px-4 py-3 text-sm font-medium text-accent hover:bg-gray-50 flex items-center justify-center gap-2 border-t border-gray-100 transition-colors"
            @click="showSuggestions = false"
          >
            {{ t('messages.shop.showMoreResults', { count: suggestionTotalCount }) }}
            <Icon name="ion:arrow-forward-outline" size="16" />
          </NuxtLink>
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