<script setup lang="ts">
definePageMeta({
  keepalive: true,
  key: (route) => route.path,
});

/** Curated promo product databaseIds (SKU list order). Swap this array for future promos. */
const PROMO_IDS = [
  4199, 4200, 656, 715, 1323, 3839, 3196, 643, 511, 4254,
  678, 517, 3198, 518, 519, 520, 1241, 3192, 44, 694,
  2653, 2667, 532, 533, 2423, 595, 4728, 3159, 4741, 2901,
  2902, 2903, 650, 574, 40, 695, 582, 660, 704, 2101,
  630, 587, 195, 588, 174, 157, 2356,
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
  title: 'Black Friday - Promo',
  ogUrl: `${baseUrl}/promo`,
  description: 'Shop Black Friday promos at Dragon Electronics. Special deals on selected TVs, air conditioners, appliances and more — available in Mauritius.',
  ogTitle: 'Black Friday - Promo | Dragon Electronics',
  ogDescription: 'Shop Black Friday promos at Dragon Electronics. Special deals on selected TVs, air conditioners, appliances and more — available in Mauritius.',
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
        <h1 class="text-2xl font-bold mt-8">Black Friday - Promo</h1>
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
