<script setup lang="ts">
definePageMeta({
  keepalive: true,
  key: (route) => route.path,
});

/** Curated promo product databaseIds (SKU list order). Swap this array for future promos. */
const PROMO_IDS = [
  4199, 4200, 656, 715, 1323, 3839, 3196, 685, 706, 710,
  707, 727, 734, 735, 736, 728, 714, 729, 510, 643,
  615, 649, 640, 659, 511, 658, 1997, 712, 655, 624,
  732, 671, 673, 682, 4254, 4138, 678, 679, 2401, 517,
  733, 3198, 518, 519, 520, 1241, 3854, 3192, 3195, 3194,
  2501, 44, 690, 4479, 3861, 694, 2653, 2667, 2678, 3266,
  532, 533, 534, 535, 537, 540, 543, 545, 546, 550,
  2423, 551, 598, 595, 662, 4728, 3160, 3159, 2890, 4741,
  2901, 2902, 2903, 3173, 3157, 3155, 2887, 2888, 4550, 650,
  693, 574, 605, 575, 576, 40, 2058, 1380, 695, 38,
  1373, 3260, 1259, 2515, 626, 3197, 582, 583, 607, 84,
  660, 2413, 704, 687, 683, 2101, 2094, 3165, 628, 651,
  630, 612, 587, 195, 588, 174, 157, 156, 2356, 2366,
  4054,
];

const { setProducts, updateProductList } = useProducts();
const { syncFilterQueryFromRoute } = useFiltering();
const appConfig = useAppConfig() as any;
const storeSettings = appConfig?.storeSettings || { showFilters: true, showOrderByDropdown: true };
const route = useRoute();

/** Full getProducts payloads blow up past ~50 IDs — batch like search. */
const PROMO_BATCH_SIZE = 40;
const nuxtApp = useNuxtApp();

const { data } = await useAsyncData('promo-products', async () => {
  const nodes: Product[] = [];
  for (let i = 0; i < PROMO_IDS.length; i += PROMO_BATCH_SIZE) {
    const batch = PROMO_IDS.slice(i, i + PROMO_BATCH_SIZE);
    const res = await nuxtApp.runWithContext(() =>
      GqlGetProducts({ include: batch, first: batch.length }),
    );
    nodes.push(...((res?.products?.nodes || []) as Product[]));
  }
  const rank = new Map(PROMO_IDS.map((id, index) => [id, index]));
  return nodes.sort(
    (a, b) => (rank.get(a.databaseId!) ?? 999) - (rank.get(b.databaseId!) ?? 999),
  );
});

const promoProducts = computed(() => (data.value || []) as Product[]);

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
    if (route.name !== 'promo' && route.name !== 'promo-pager') return;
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
  title: 'End of Year - Promo',
  ogUrl: `${baseUrl}/promo`,
  description: 'Shop End of Year promos at Dragon Electronics. Special deals on selected TVs, air conditioners, appliances and more — available in Mauritius.',
  ogTitle: 'End of Year - Promo | Dragon Electronics',
  ogDescription: 'Shop End of Year promos at Dragon Electronics. Special deals on selected TVs, air conditioners, appliances and more — available in Mauritius.',
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/promo` }],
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
        <h1 class="text-2xl font-bold mt-8">End of Year - Promo</h1>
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
