<script setup>
const { toggleBodyClass, removeBodyClass } = useHelpers();
const { isFiltersActive } = await useFiltering();
onBeforeUnmount(() => {
  removeBodyClass('show-filters');
});
</script>

<template>
  <div class="relative inline-flex">
    <button
      class="relative inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-accent rounded-lg hover:bg-accent/90 transition-colors shadow-sm"
      aria-label="Show filters"
      @click.prevent="toggleBodyClass('show-filters')"
      title="Show filters">
      <Icon name="ion:funnel-outline" size="18" />
      <span>Filters</span>
    </button>
    <span class="absolute z-20 w-2.5 h-2.5 rounded-full bg-white border-2 border-accent -top-1 -right-1" v-if="isFiltersActive" />
  </div>
</template>
