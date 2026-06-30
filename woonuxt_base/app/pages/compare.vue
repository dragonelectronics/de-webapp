<script setup lang="ts">

import { COMPARE_CATEGORY_LINKS } from '~/config/compare-config';

import { getCompareRoot } from '~/utils/compare-product';



useSeoMeta({

  title: 'Compare Products',

  robots: 'noindex, nofollow',

});



const { theList, isEmpty, clearCompare, removeFromCompare } = useCompare();



const products = ref<Product[]>([]);

const isLoading = ref(true);

const loadError = ref<string | null>(null);



async function loadCompareProducts(): Promise<void> {

  const ids = theList.value.map((item) => item.databaseId);

  if (!ids.length) {

    products.value = [];

    isLoading.value = false;

    return;

  }



  isLoading.value = true;

  loadError.value = null;



  try {

    const { products: result } = await GqlGetCompareProducts({ include: ids });

    const nodes = (result?.nodes ?? []) as Product[];



    const orderMap = new Map(ids.map((id, index) => [id, index]));

    products.value = [...nodes].sort(

      (a, b) => (orderMap.get(a.databaseId!) ?? 0) - (orderMap.get(b.databaseId!) ?? 0),

    );



    const foundIds = new Set(products.value.map((p) => p.databaseId));

    ids.forEach((id) => {

      if (!foundIds.has(id)) removeFromCompare(id);

    });

  } catch {

    loadError.value = 'Unable to load products for comparison. Please try again.';

  } finally {

    isLoading.value = false;

  }

}



onMounted(async () => {

  await loadCompareProducts();

});



watch(

  () => theList.value.map((item) => item.databaseId).join(','),

  async () => {

    if (import.meta.client) await loadCompareProducts();

  },

);



const compareRootName = computed(() => getCompareRoot(products.value[0] ?? {})?.name ?? '');



const browseCategorySlug = computed(() => {

  const key = theList.value[0]?.groupKey;

  if (!key) return null;

  return key.includes(':') ? key.split(':')[0] : key;

});



const browseCategoryLabel = computed(() => {

  if (!browseCategorySlug.value) return '';

  return COMPARE_CATEGORY_LINKS.find((cat) => cat.slug === browseCategorySlug.value)?.label ?? 'products';

});

</script>



<template>

  <div class="w-[90%] max-w-5xl mx-auto py-8 md:py-12 overflow-x-hidden">

    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

      <div>

        <h1 class="text-2xl md:text-3xl font-bold text-gray-900">Compare Products</h1>

        <p v-if="compareRootName" class="text-sm text-gray-500 mt-1">{{ compareRootName }}</p>

      </div>

      <button

        v-if="!isEmpty"

        type="button"

        class="text-sm text-gray-500 hover:text-accent underline self-start"

        @click="clearCompare"

      >

        Clear all

      </button>

    </div>



    <div v-if="isLoading" class="text-center py-16 text-gray-500">

      Loading comparison...

    </div>



    <div v-else-if="loadError" class="text-center py-16">

      <p class="text-gray-600 mb-4">{{ loadError }}</p>

      <button

        type="button"

        class="bg-primary text-white px-6 py-2 rounded-full font-semibold"

        @click="loadCompareProducts"

      >

        Retry

      </button>

    </div>



    <div v-else-if="isEmpty" class="text-center py-12 md:py-16">

      <Icon name="ion:git-compare-outline" size="48" class="text-gray-300 mx-auto mb-4" />

      <h2 class="text-lg font-semibold text-gray-800 mb-2">Nothing to compare yet</h2>

      <p class="text-gray-600 mb-2 max-w-md mx-auto">

        Pick up to 2 products from the same category to compare specs and features side by side.

      </p>

      <p class="text-sm font-medium text-gray-700 mb-3">Browse a category to get started</p>

      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 max-w-xl mx-auto">

        <NuxtLink

          v-for="cat in COMPARE_CATEGORY_LINKS"

          :key="cat.slug"

          :to="`/${cat.slug}`"

          class="text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-2 hover:border-primary hover:text-primary transition-colors"

        >

          {{ cat.label }}

        </NuxtLink>

      </div>

    </div>



    <div v-else-if="products.length === 1" class="text-center py-12">

      <p class="text-gray-600 mb-2">You have 1 product selected.</p>

      <p class="text-sm text-gray-500 mb-6">Add one more product from the same category to compare side by side.</p>

      <NuxtLink

        v-if="browseCategorySlug"

        :to="`/${browseCategorySlug}`"

        class="inline-block text-sm text-primary hover:underline mb-8"

      >

        Browse more {{ browseCategoryLabel }}

      </NuxtLink>

      <CompareTable :products="products" />

    </div>



    <CompareTable v-else-if="products.length >= 2" :products="products" />

  </div>

</template>


