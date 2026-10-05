<script setup>
const { getFilter, setFilter, isFiltersActive } = useFiltering();

const props = defineProps({
  terms: { type: Array, required: true },
  label: { type: String, default: '' },
  openByDefault: { type: Boolean, default: true },
  showCount: { type: Boolean, default: false },
});

const isOpen = ref(props.openByDefault);
const selectedTerms = ref([]);
const selectedMainCategory = ref(null);

const route = useRoute();
const categorySlug = route.params.categorySlug;

function syncSelectedTermsFromRoute() {
  const categories = getFilter('category') || [];
  if (categories.length) {
    selectedTerms.value = categories;
    return;
  }
  // Only auto-select category if it's in the terms list (not when showing child categories only)
  if (categorySlug && props.terms.some((term) => term.slug === categorySlug)) {
    selectedTerms.value = [categorySlug];
  } else {
    selectedTerms.value = [];
  }
}

watch(() => route.query.filter, syncSelectedTermsFromRoute, { immediate: true });

// Separate main categories (no parent) from subcategories
const mainCategories = computed(() => {
  return props.terms.filter(term => !term.parent?.node);
});

// Check if all terms are child categories (all have parents)
const allTermsAreChildren = computed(() => {
  return props.terms.length > 0 && props.terms.every(term => term.parent?.node);
});

const subcategories = computed(() => {
  if (!selectedMainCategory.value) return [];
  
  // Find the selected main category and return its children, filtering out empty ones
  const mainCat = props.terms.find(term => term.slug === selectedMainCategory.value);
  const children = mainCat?.children?.nodes || [];
  return children.filter(child => child.count && child.count > 0);
});

// Watch for changes in selected terms to update main category selection
watch(selectedTerms, (newTerms) => {
  if (newTerms.length === 0) {
    selectedMainCategory.value = null;
    return;
  }

  // Check if any selected term is a main category
  const selectedMainCat = mainCategories.value.find(cat => newTerms.includes(cat.slug));
  if (selectedMainCat) {
    selectedMainCategory.value = selectedMainCat.slug;
    return;
  }

  // Check if any selected term is a subcategory and set its parent as selected
  for (const term of props.terms) {
    if (term.children?.nodes) {
      const hasSelectedChild = term.children.nodes.some(child => newTerms.includes(child.slug));
      if (hasSelectedChild) {
        selectedMainCategory.value = term.slug;
        return;
      }
    }
  }
}, { immediate: true });

watch(isFiltersActive, () => {
  // uncheck all checkboxes when filters are cleared
  if (!isFiltersActive.value) {
    selectedTerms.value = [];
    selectedMainCategory.value = null;
  }
});

// Handle main category selection
const onMainCategoryClick = (categorySlug) => {
  if (selectedMainCategory.value === categorySlug) {
    // If clicking the same main category, collapse it
    selectedMainCategory.value = null;
    
    // Check if there are actually any selections to remove
    const categoryToRemove = props.terms.find(cat => cat.slug === categorySlug);
    const childSlugs = categoryToRemove?.children?.nodes?.map(child => child.slug) || [];
    const selectionsToRemove = [categorySlug, ...childSlugs];
    const hasSelectionsToRemove = selectionsToRemove.some(slug => selectedTerms.value.includes(slug));
    
    if (hasSelectionsToRemove) {
      // Remove this category and its children from selected terms
      selectedTerms.value = selectedTerms.value.filter(slug => 
        !selectionsToRemove.includes(slug)
      );
      // Only trigger filtering when we actually removed selections
      checkboxChanged();
    }
    // If no selections to remove, just collapse without filtering
  } else {
    // Expand new category (just UI change, no filtering needed)
    selectedMainCategory.value = categorySlug;
  }
};

// Update the URL when the checkbox is changed
const checkboxChanged = () => {
  setFilter('category', selectedTerms.value);
};
</script>

<template>
  <div v-if="mainCategories.length || allTermsAreChildren">
    <div class="cursor-pointer flex font-semibold mt-8 justify-between items-center" @click="isOpen = !isOpen">
      <span>{{ label || $t('messages.shop.category', 2) }}</span>
      <Icon name="ion:chevron-down-outline" class="transform" :class="isOpen ? 'rotate-180' : ''" />
    </div>
    <div v-show="isOpen" class="mt-3 mr-1 max-h-[240px] overflow-auto custom-scrollbar">
      
      <!-- Child Categories Only (when all terms have parents) -->
      <div v-if="allTermsAreChildren" class="grid gap-1.5">
        <div v-for="term in props.terms" :key="term.slug" class="flex gap-2 items-start main-category-row">
          <input 
            :id="term.slug" 
            v-model="selectedTerms" 
            type="checkbox" 
            :value="term.slug" 
            @change="checkboxChanged" 
          />
          <label :for="term.slug" class="cursor-pointer m-0 text-sm flex-1 leading-tight font-medium">
            <span v-html="term.name" />
            <small v-if="showCount" class="ml-1 text-gray-400 tabular-nums" aria-hidden="true">({{ term.count || 0 }})</small>
          </label>
        </div>
      </div>
      
      <!-- Main Categories (when showing parent/child hierarchy) -->
      <div v-else class="grid gap-1.5">
        <div v-for="term in mainCategories" :key="term.slug" class="flex flex-col gap-1">
          <!-- Main Category -->
          <div class="flex gap-2 items-start main-category-row">
            <input 
              :id="term.slug" 
              v-model="selectedTerms" 
              type="checkbox" 
              :value="term.slug" 
              @change="checkboxChanged" 
            />
            <label :for="term.slug" class="cursor-pointer m-0 text-sm flex-1 leading-tight font-medium">
              <span v-html="term.name" />
              <small v-if="showCount" class="ml-1 text-gray-400 tabular-nums" aria-hidden="true">({{ term.count || 0 }})</small>
            </label>
            <!-- Expand/Collapse button -->
            <button 
              v-if="term.children?.nodes?.length" 
              @click="onMainCategoryClick(term.slug)"
              class="text-gray-400 hover:text-gray-600 transition-colors ml-1 expand-btn"
              type="button"
              :title="selectedMainCategory === term.slug ? 'Collapse subcategories' : 'Expand subcategories'"
            >
              <Icon 
                name="ion:chevron-down-outline" 
                class="w-4 h-4 transform transition-transform" 
                :class="selectedMainCategory === term.slug ? 'rotate-180' : ''" 
              />
            </button>
          </div>

          <!-- Subcategories (shown when main category is expanded) -->
          <div 
            v-if="selectedMainCategory === term.slug && subcategories.length" 
            class="subcategories-container"
          >
            <div v-for="subTerm in subcategories" :key="subTerm.slug" class="flex gap-2 items-start subcategory-row">
              <input 
                :id="subTerm.slug" 
                v-model="selectedTerms" 
                type="checkbox" 
                :value="subTerm.slug" 
                @change="checkboxChanged" 
              />
              <label :for="subTerm.slug" class="cursor-pointer m-0 text-sm flex-1 leading-tight text-gray-600">
                <span v-html="subTerm.name" />
                <small v-if="showCount" class="ml-1 text-gray-400 tabular-nums" aria-hidden="true">({{ subTerm.count || 0 }})</small>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.main-category-row {
  @apply p-1 rounded transition-colors;
}

.main-category-row:hover {
  @apply bg-gray-50;
}

.subcategories-container {
  @apply ml-6 mt-1 border-l-2 border-gray-200 pl-3 space-y-1;
  animation: slideDown 0.2s ease-out;
}

.subcategory-row {
  @apply p-1 rounded transition-colors;
  position: relative;
}

.subcategory-row:hover {
  @apply bg-gray-50;
}

.subcategory-row::before {
  content: '';
  @apply absolute left-0 top-1/2 w-3 h-px bg-gray-300;
  transform: translateY(-50%) translateX(-12px);
}

.expand-btn {
  @apply flex items-center justify-center w-6 h-6 rounded hover:bg-gray-100;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
