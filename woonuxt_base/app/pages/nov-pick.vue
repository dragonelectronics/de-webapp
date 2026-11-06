<script setup lang="ts">
definePageMeta({
  keepalive: true,
  key: (route) => route.path,
});

/** Temporary November promo — curated product databaseIds (model list order). */
const NOV_PICK_IDS = [
  643, 4254, 3198, 519, 2581, 2653, 2423, 3159, 2901,
  650, 1380, 2413, 2101, 628, 587, 2356, 4054,
];

const { setProducts, updateProductList } = useProducts();
const { syncFilterQueryFromRoute } = useFiltering();
const appConfig = useAppConfig() as any;
const storeSettings = appConfig?.storeSettings || { showFilters: true, showOrderByDropdown: true };
const route = useRoute();

const { data } = await useAsyncGql('getProducts', {
  include: NOV_PICK_IDS,
  first: NOV_PICK_IDS.length,
});

const promoProducts = computed(() => (data.value?.products?.nodes || []) as Product[]);

watch(
  promoProducts,
  (products) => {
    setProducts(products);
    updateProductList();
  },
  { immediate: true },
);

watch(
  () => route.query,
  () => {
    if (route.name !== 'nov-pick' && route.name !== 'nov-pick-pager') return;
    updateProductList();
  },
  { immediate: true },
);

onActivated(() => {
  syncFilterQueryFromRoute();
  setProducts(promoProducts.value);
  updateProductList();
});

const { baseUrl } = useAppConfig();

useSeoMeta({
  title: 'November Picks',
  ogUrl: `${baseUrl}/nov-pick`,
  description: 'Shop our November picks at Dragon Electronics. Special deals on selected TVs, air conditioners, appliances and more — available in Mauritius.',
  ogTitle: 'November Picks | Dragon Electronics',
  ogDescription: 'Shop our November picks at Dragon Electronics. Special deals on selected TVs, air conditioners, appliances and more — available in Mauritius.',
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/nov-pick` }],
});
</script>

<template>
  <div class="w-[90%] mx-auto">
    <div class="flex items-start gap-16">
      <Filters
        v-if="storeSettings?.showFilters"
        :hide-categories="true"
        :show-listing-subcategories="true"
      />

      <div class="flex-1 min-w-0">
        <h1 class="text-2xl font-bold mt-8">November Picks</h1>
        <div class="flex items-center justify-between w-full gap-4 md:gap-8">
          <ShowFilterTrigger v-if="storeSettings?.showFilters" class="xl:hidden" />
          <ProductResultCount class="flex-1" />
          <OrderByDropdown class="hidden md:inline-flex" v-if="storeSettings?.showOrderByDropdown" />
        </div>

        <ProductGrid v-if="promoProducts.length" card-type="alternate" />
        <NoProductsFound v-else />
      </div>
    </div>
  </div>
</template>
