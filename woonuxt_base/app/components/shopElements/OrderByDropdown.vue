<script setup>
import { isCategorySortEnabled } from '~/config/category-sort';

const { getOrderQuery, setOrderQuery } = await useSorting();
const appConfig = useAppConfig();
const route = useRoute();
const storeSettings = appConfig?.storeSettings ?? {};
const selectedOrder = ref(getOrderQuery());
const orderby = ref(selectedOrder.value.orderBy || 'price');
const order = ref(selectedOrder.value.order || 'ASC');

// "Category A–Z" only on AC, Built-In, Refrigerator, Washer pages
const showCategorySort = computed(() => isCategorySortEnabled(route.params.categorySlug));

// Update the URL when the checkbox is changed
watch([orderby, order], () => {
  setOrderQuery(orderby.value, order.value);
});
</script>

<template>
  <div class="inline-flex ml-auto -space-x-px shadow-sm rounded-m isolate">
    <button
      class="relative inline-flex items-center p-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-l-md hover:bg-gray-50 focus:z-20"
      aria-label="Sort"
      @click="order = order === 'ASC' ? 'DESC' : 'ASC'">
      <Icon name="ion:filter-outline" size="18" :class="order === 'ASC' ? 'rotate-180' : ''" class="transition-transform transform transform-origin-center" />
    </button>
    <select id="orderby-dropdown" v-model="orderby" class="bg-white rounded-l-none" aria-label="Order by">
      <option value="date">{{ $t('messages.general.latest') }}</option>
      <option value="price">{{ $t('messages.shop.price') }} {{ orderby === 'price' ? (order === 'ASC' ? '↑' : '↓') : '' }}</option>
      <option v-if="storeSettings.showReviews" value="rating">{{ $t('messages.shop.rating') }}</option>
      <option value="discount">{{ $t('messages.shop.discount') }}</option>
      <option v-if="showCategorySort" value="category">
        {{ $t('messages.shop.category', 1) }} {{ orderby === 'category' ? (order === 'ASC' ? 'A–Z' : 'Z–A') : 'A–Z' }}
      </option>
    </select>
  </div>
</template>
