<script setup lang="ts">
import {
  APPLIANCE_SIZE_FILTER_KEY,
  categoryWidthKind,
  parseApplianceSize,
  productWidthKind,
  widthOptionsForKind,
  type WidthKind,
  type WidthOption,
} from '~/utils/appliance-size-filter';

const { categoryTerms } = defineProps({
  categoryTerms: { type: Array as PropType<Array<{ slug?: string | null; parent?: { node?: { slug?: string | null } | null } | null }>>, default: () => [] },
});

const route = useRoute();
const { getFilter, setFilter, isFiltersActive, getSelectedCategories } = useFiltering();
const { allProducts } = useProducts();

const selectedTerms = ref(getFilter(APPLIANCE_SIZE_FILTER_KEY) || []);
const isOpen = ref(true);

const activeKinds = computed(() => {
  const kinds = new Set<WidthKind>();
  const pageSlug = route.params.categorySlug as string | undefined;
  const pageKind = pageSlug ? categoryWidthKind(pageSlug, categoryTerms) : null;

  if (pageKind) {
    kinds.add(pageKind);
    return kinds;
  }

  getSelectedCategories().forEach((slug) => {
    const kind = categoryWidthKind(slug, categoryTerms);
    if (kind) kinds.add(kind);
  });

  return kinds;
});

const availableOptions = computed(() => {
  const options: WidthOption[] = [];
  if (activeKinds.value.has('oven')) options.push(...widthOptionsForKind('oven'));
  if (activeKinds.value.has('range')) options.push(...widthOptionsForKind('range'));
  return options;
});

const optionCounts = computed(() => {
  const counts = new Map<string, number>();
  availableOptions.value.forEach((option) => counts.set(option.slug, 0));

  (allProducts.value || []).forEach((product) => {
    const kind = productWidthKind(product);
    if (!kind || !activeKinds.value.has(kind)) return;
    const raw = product.metaData?.find((meta) => meta?.key === APPLIANCE_SIZE_FILTER_KEY)?.value;
    const size = parseApplianceSize(raw);
    if (size == null) return;
    const option = widthOptionsForKind(kind).find((item) => size >= item.min && size <= item.max);
    if (!option || !counts.has(option.slug)) return;
    counts.set(option.slug, (counts.get(option.slug) || 0) + 1);
  });

  return counts;
});

const visibleOptions = computed(() =>
  availableOptions.value.filter((option) => (optionCounts.value.get(option.slug) || 0) > 0),
);

watch(visibleOptions, (options) => {
  if (!allProducts.value?.length) return;
  const allowed = new Set(options.map((option) => option.slug));
  const next = selectedTerms.value.filter((slug) => allowed.has(slug));
  if (next.length === selectedTerms.value.length) return;
  selectedTerms.value = next;
  setFilter(APPLIANCE_SIZE_FILTER_KEY, next);
});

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
  <div v-if="visibleOptions.length" class="pt-4">
    <div class="cursor-pointer flex font-semibold leading-none justify-between items-center" @click="isOpen = !isOpen">
      <span>Width</span>
      <Icon name="ion:chevron-down-outline" class="transform" :class="isOpen ? 'rotate-180' : ''" />
    </div>
    <div v-show="isOpen" class="mt-3 mr-1 max-h-[240px] grid gap-1 overflow-auto custom-scrollbar">
      <div v-for="option in visibleOptions" :key="option.slug" class="flex gap-2 items-center">
        <input :id="`size-${option.slug}`" v-model="selectedTerms" type="checkbox" :value="option.slug" @change="checkboxChanged" />
        <label :for="`size-${option.slug}`" class="cursor-pointer m-0 text-sm flex items-center flex-wrap">
          <span>{{ option.label }}</span>
          <small class="ml-1 text-gray-400 tabular-nums" aria-hidden="true">({{ optionCounts.get(option.slug) || 0 }})</small>
        </label>
      </div>
    </div>
  </div>
</template>
