<script setup>
import Slider from '@vueform/slider';

const { getFilter, setFilter, isFiltersActive } = useFiltering();
const runtimeConfig = useRuntimeConfig();
const maxPrice = runtimeConfig?.public?.MAX_PRICE || 100000;
const currencySymbol = runtimeConfig?.public?.CURRENCY_SYMBOL || 'Rs';

const activeFilters = ref(getFilter('price'));
const price = activeFilters.value.length ? ref(activeFilters.value) : ref([0, maxPrice]);
const isOpen = ref(true);

const formatWithCommas = (val) => Number(val).toLocaleString('en-US');
const stripCommas = (val) => val.replace(/,/g, '');

const displayFrom = ref(formatWithCommas(price.value[0]));
const displayTo = ref(formatWithCommas(price.value[1]));

const onFromBlur = () => {
  const numeric = parseInt(stripCommas(displayFrom.value), 10);
  if (!isNaN(numeric)) {
    price.value = [numeric, price.value[1]];
    displayFrom.value = formatWithCommas(numeric);
    applyPrice();
  }
};

const onToBlur = () => {
  const numeric = parseInt(stripCommas(displayTo.value), 10);
  if (!isNaN(numeric)) {
    price.value = [price.value[0], numeric];
    displayTo.value = formatWithCommas(numeric);
    applyPrice();
  }
};

const resetSlider = () => {
  price.value = [0, maxPrice];
  displayFrom.value = String(0);
  displayTo.value = String(maxPrice);
};

const applyPrice = () => {
  setFilter('price', price.value);
};

watch(isFiltersActive, () => {
  if (!isFiltersActive.value) resetSlider();
});

watch(price, (val) => {
  displayFrom.value = formatWithCommas(val[0]);
  displayTo.value = formatWithCommas(val[1]);
});
</script>

<template>
  <div>
    <div class="cursor-pointer flex font-semibold mt-8 leading-none justify-between items-center" @click="isOpen = !isOpen">
      <span>{{ $t('messages.shop.price') }}</span>
      <Icon name="ion:chevron-down-outline" class="transform" :class="isOpen ? 'rotate-180' : ''" />
    </div>
    <div v-show="isOpen" class="mt-3 grid gap-4 grid-cols-2">
      <div class="flex relative items-center">
        <input
          id="price-from"
          v-model="displayFrom"
          class="bg-white border rounded-lg max-w-full border-gray-200 leading-none w-auto p-2 pl-7 md:text-sm"
          type="text"
          inputmode="numeric"
          placeholder="From"
          @blur="onFromBlur" />
        <label for="price-from" class="leading-none px-2 text-gray-400 absolute" v-html="currencySymbol" />
      </div>
      <div class="flex relative items-center">
        <input
          id="price-to"
          v-model="displayTo"
          class="bg-white border rounded-lg max-w-full border-gray-200 leading-none w-auto p-2 pl-7 md:text-sm"
          type="text"
          inputmode="numeric"
          placeholder="Up to"
          @blur="onToBlur" />
        <label for="price-to" class="leading-none px-2 text-gray-400 absolute" v-html="currencySymbol" />
      </div>
      <div class="mx-1 mt-1 col-span-full">
        <Slider v-model="price" :tooltips="false" :min="0" :max="maxPrice" ariaLabelledby="price-from price-to" @update="applyPrice" />
      </div>
    </div>
  </div>
</template>

<style src="@vueform/slider/themes/default.css"></style>
