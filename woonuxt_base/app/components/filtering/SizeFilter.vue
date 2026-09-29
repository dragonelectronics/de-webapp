<script setup lang="ts">
import {
  APPLIANCE_SIZE_FILTER_KEY,
  APPLIANCE_SIZE_RANGES,
  isProductInApplianceSizeScope,
  parseApplianceSize,
} from '~/utils/appliance-size-filter';

const { getFilter, setFilter, isFiltersActive } = useFiltering();
const { allProducts } = useProducts();

const selectedTerms = ref(getFilter(APPLIANCE_SIZE_FILTER_KEY) || []);
const isOpen = ref(true);

const rangeCounts = computed(() => {
  const counts = new Map<string, number>();
  APPLIANCE_SIZE_RANGES.forEach((range) => counts.set(range.slug, 0));

  (allProducts.value || []).forEach((product) => {
    if (!isProductInApplianceSizeScope(product)) return;
    const raw = product.metaData?.find((meta) => meta?.key === APPLIANCE_SIZE_FILTER_KEY)?.value;
    const size = parseApplianceSize(raw);
    if (size == null) return;
    const range = APPLIANCE_SIZE_RANGES.find((item) => size >= item.min && size <= item.max);
    if (!range) return;
    counts.set(range.slug, (counts.get(range.slug) || 0) + 1);
  });

  return counts;
});

const visibleRanges = computed(() =>
  APPLIANCE_SIZE_RANGES.filter((range) => (rangeCounts.value.get(range.slug) || 0) > 0),
);

watch(
  () => getFilter(APPLIANCE_SIZE_FILTER_KEY).join(','),
  (next) => {
    selectedTerms.value = next ? next.split(',') : [];
  },
);

watch(isFiltersActive, () => {
  if (!isFiltersActive.value) selectedTerms.value = [];
});

const checkboxChanged = () => {
  setFilter(APPLIANCE_SIZE_FILTER_KEY, selectedTerms.value);
};
</script>

<template>
  <div v-if="visibleRanges.length" class="pt-4">
    <div class="cursor-pointer flex font-semibold leading-none justify-between items-center" @click="isOpen = !isOpen">
      <span>Size</span>
      <Icon name="ion:chevron-down-outline" class="transform" :class="isOpen ? 'rotate-180' : ''" />
    </div>
    <div v-show="isOpen" class="mt-3 mr-1 max-h-[240px] grid gap-1 overflow-auto custom-scrollbar">
      <div v-for="range in visibleRanges" :key="range.slug" class="flex gap-2 items-center">
        <input :id="`size-${range.slug}`" v-model="selectedTerms" type="checkbox" :value="range.slug" @change="checkboxChanged" />
        <label :for="`size-${range.slug}`" class="cursor-pointer m-0 text-sm flex items-center flex-wrap">
          <span>{{ range.label }}</span>
          <small class="ml-1 text-gray-400 tabular-nums" aria-hidden="true">({{ rangeCounts.get(range.slug) || 0 }})</small>
        </label>
      </div>
    </div>
  </div>
</template>
