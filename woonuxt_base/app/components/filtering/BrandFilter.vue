<script setup lang="ts">
const route = useRoute();
const { getFilter, setFilter, isFiltersActive } = useFiltering();

const { brands } = defineProps({
  brands: { type: Array as PropType<Array<{name: string, slug: string, count: number}>>, required: true },
});

// On brand page, show current brand as selected even when URL has no filter (so we don't add filter on load)
const urlBrands = () => getFilter('brand') || [];
const brandPageSlug = () => (route.name === 'brand-page' && route.params.slug) ? [route.params.slug as string] : [];
const selectedBrands = ref(urlBrands().length ? urlBrands() : brandPageSlug());
const isOpen = ref(true);

watch([() => route.name, () => route.params.slug, isFiltersActive], () => {
  if (!isFiltersActive.value) selectedBrands.value = [];
  else if (urlBrands().length) selectedBrands.value = urlBrands();
  else selectedBrands.value = brandPageSlug();
});

// Update the URL when the checkbox is changed
const checkboxChanged = () => {
  setFilter('brand', selectedBrands.value);
};
</script>

<template>
  <div class="cursor-pointer flex font-semibold leading-none justify-between items-center" @click="isOpen = !isOpen">
    <span>Shop by Brand</span>
    <Icon name="ion:chevron-down-outline" class="transform" :class="isOpen ? 'rotate-180' : ''" />
  </div>
  <div v-show="isOpen" class="mt-3 mr-1 max-h-[240px] grid gap-1 overflow-auto custom-scrollbar">
    <div v-for="brand in brands" :key="brand.slug" class="flex gap-2 items-center">
      <input :id="`brand-${brand.slug}`" v-model="selectedBrands" type="checkbox" :value="brand.slug" @change="checkboxChanged" />
      <label :for="`brand-${brand.slug}`" class="cursor-pointer m-0 text-sm flex items-center flex-wrap">
        <span>{{ brand.name }}</span>
        <small class="ml-1 text-gray-400 tabular-nums" aria-hidden="true">({{ brand.count }})</small>
      </label>
    </div>
  </div>
</template>
