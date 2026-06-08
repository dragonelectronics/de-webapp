<script lang="ts" setup>
const { siteName, description, shortDescription } = useAppConfig();

/** GraphQL returns products by `orderby` (default DATE), not by `include` list order. */
function orderNodesByInclude<T extends { databaseId?: number }>(nodes: T[], include: number[]): T[] {
  const rank = new Map(include.map((id, i) => [id, i]));
  return [...nodes].sort((a, b) => {
    const ra = rank.get(a.databaseId ?? -1) ?? 999;
    const rb = rank.get(b.databaseId ?? -1) ?? 999;
    return ra - rb;
  });
}

const carousel1Ids = [1380, 2007, 40, 38];
const carousel2Ids = [654, 628, 2101, 84];
const carousel3Ids = [685, 643, 727, 735];
const carousel4Ids = [576, 575, 693];
const carousel5Ids = [174,587, 555, 517];
const carousel6Ids = [538, 2521, 682, 626];
const carousel7Ids = [2653, 644, 645];

// Fire all data fetches in parallel (categories, brands, carousels)
const categoriesPromise = useAsyncGql('getProductCategories', { first: 6 });
const brandsPromise = useAsyncGql('getProductBrands');
const carousel1Promise = useAsyncGql('getProducts', { include: carousel1Ids, first: 4 });
const carousel2Promise = useAsyncGql('getProducts', { include: carousel2Ids, first: 4 });
const carousel3Promise = useAsyncGql('getProducts', { include: carousel3Ids, first: 4 });
const carousel4Promise = useAsyncGql('getProducts', { include: carousel4Ids, first: 3 });
const carousel5Promise = useAsyncGql('getProducts', { include: carousel5Ids, first: 4 });
const carousel6Promise = useAsyncGql('getProducts', { include: carousel6Ids, first: 4 });
const carousel7Promise = useAsyncGql('getProducts', { include: carousel7Ids, first: 3 });

const [
  { data, error: categoriesError },
  { data: brandsData },
  { data: c1Data },
  { data: c2Data },
  { data: c3Data },
  { data: c4Data },
  { data: c5Data },
  { data: c6Data },
  { data: c7Data },
] = await Promise.all([
  categoriesPromise, brandsPromise,
  carousel1Promise, carousel2Promise, carousel3Promise, carousel4Promise, carousel5Promise, carousel6Promise, carousel7Promise,
]);

const productCategories = data.value?.productCategories?.nodes || [];
const carousel1 = computed(() => orderNodesByInclude(c1Data.value?.products?.nodes || [], carousel1Ids));
const carousel2 = computed(() => orderNodesByInclude(c2Data.value?.products?.nodes || [], carousel2Ids));
const carousel3 = computed(() => orderNodesByInclude(c3Data.value?.products?.nodes || [], carousel3Ids));
const carousel4 = computed(() => orderNodesByInclude(c4Data.value?.products?.nodes || [], carousel4Ids));
const carousel5 = computed(() => orderNodesByInclude(c5Data.value?.products?.nodes || [], carousel5Ids));
const carousel6 = computed(() => orderNodesByInclude(c6Data.value?.products?.nodes || [], carousel6Ids));
const carousel7 = computed(() => orderNodesByInclude(c7Data.value?.products?.nodes || [], carousel7Ids));

if (categoriesError.value) {
  console.error('Error loading product categories:', categoriesError.value);
}

const allBrands = brandsData.value?.productBrands?.nodes || [];

// Map brand names (with variations) to their logos
const brandLogoMap: Record<string, string> = {
  'LG': '/images/brand_logos/LG_logo.avif',
  'Ariston': '/images/brand_logos/Ariston_logo.avif',
  'Ufesa': '/images/brand_logos/Ufesa_logo.avif',
  'Turbo Air': '/images/brand_logos/Turboair_logo.avif',
  'TurboAir': '/images/brand_logos/Turboair_logo.avif',
  'Turboair': '/images/brand_logos/Turboair_logo.avif',
  'DE FAN': '/images/brand_logos/DE_FAN_LOGO.avif'
};

// Helper function to normalize brand names for matching (remove spaces, lowercase)
const normalizeBrandName = (name: string): string => {
  return name.replace(/\s+/g, '').toLowerCase();
};

// Match fetched brands with hardcoded logos
const brands = computed(() => {
  const matchedBrands = new Map();
  
  Object.keys(brandLogoMap).forEach(brandName => {
    // Try exact match first
    let brand = allBrands.find((b: any) => b.name === brandName);
    
    // If no exact match, try case-insensitive and space-insensitive match
    if (!brand) {
      const normalizedBrandName = normalizeBrandName(brandName);
      brand = allBrands.find((b: any) => normalizeBrandName(b.name) === normalizedBrandName);
    }
    
    // Only add if brand found and not already added (deduplicate by slug)
    if (brand && !matchedBrands.has(brand.slug)) {
      matchedBrands.set(brand.slug, {
        name: brand.name,
        slug: brand.slug,
        logo: brandLogoMap[brandName]
      });
    }
  });
  
  return Array.from(matchedBrands.values());
});

const { baseUrl } = useAppConfig();

useSeoMeta({
  title: `Home`,
  ogTitle: siteName,
  ogUrl: baseUrl,
  description: description,
  ogDescription: shortDescription,
  ogImage: `${baseUrl}/favicon/android-chrome-512x512.png`,
  twitterImage: `${baseUrl}/favicon/android-chrome-512x512.png`,
  twitterCard: `summary_large_image`,
});
useHead({
  link: [{ rel: 'canonical', href: baseUrl }],
});
</script>

<template>
  <main>
    <h1 class="sr-only">Dragon Electronics — Official LG, Ariston, Turbo Air &amp; Ufesa Distributor in Mauritius</h1>
    <div class="container mx-auto w-full mt-8 md:mt-0">
 <img
        src="/images/banners/OPTSSEPPICKV2.png"
        alt="Dragon Electronics Special Offers"
        loading="eager"
        fetchpriority="high"
        decoding="async"
        class="hidden md:block mt-6 h-full object-cover flex justify-center items-center rounded-[50px]"
      >
      <img
        src="/images/hero/OPTSMOBVER.webp"
        alt="Dragon Electronics Special Offers"
        loading="eager"
        fetchpriority="high"
        decoding="async"
        class="md:hidden mt-4 w-full object-cover rounded-[30px]"
      >
  </div>
  <HeroBannerCarouselV2 />

  <NuxtLink to="https://api.whatsapp.com/send/?phone=23052881888&text&type=phone_number&app_absent=0" class="block mb-10">
      <Banner 
        image-src="/images/hero/monitor_MD.webp"
        alt="monitor"
        class="rounded-[140px]"
      />
    </NuxtLink>

<!-- Temporary hide the sections below -->
  <!-- <ProductCategories /> -->

  <!-- Shop by Brands Section -->
  <!-- <section class="py-16 bg-white">
    <div class="container mx-auto px-4">
      <div class="text-center mb-8 md:mb-12">
        <h2 class="text-xl md:text-2xl lg:text-3xl font-bold mb-4 text-gray-900 px-4">Shop by Brand</h2>
      </div> -->
      
      <!-- Brands Grid -->
      <!-- <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 max-w-7xl mx-auto">
        <a
          v-for="brand in brands"
          :key="brand.name"
          :href="`/brand/${brand.slug}`"
          class="bg-white rounded-lg shadow-sm p-6 md:p-8 hover:shadow-md transition-all duration-300 cursor-pointer hover:-translate-y-1 flex items-center justify-center"
        >
          <img
            :src="brand.logo"
            :alt="brand.name"
            loading="lazy"
            decoding="async"
            class="w-full h-20 md:h-24 object-contain"
          >
        </a>
      </div>
    </div>
  </section> -->

    <!-- <NuxtLink to="/microwave/mw-convection/lg-solardom-microwave-grill-convection-steam-38l">
      <Banner 
        image-src="/images/hero/SOLARDOM_AFBUYNOW.webp"
        alt="S65TR"
        class="rounded-[140px]"
      />
    </NuxtLink> -->

    <section class="container gap-y-4">
      <ProductCarousel :products="carousel7" card-type="alternate" />
    </section>

    <section class="py-16 container gap-y-4">
      <ProductCarousel :products="carousel1" card-type="alternate" />
    </section>

    <section class="container gap-y-4">
      <ProductCarousel :products="carousel2" card-type="alternate" />
    </section>
    
    <section class="container gap-y-4">
      <ProductCarousel :products="carousel3" card-type="alternate" />
    </section>

    <section class="container gap-y-4">
      <ProductCarousel :products="carousel4" card-type="alternate" />
    </section>

    <section class="container gap-y-4">
      <ProductCarousel :products="carousel5" card-type="alternate" />
    </section>

    <section class="container gap-y-4">
      <ProductCarousel :products="carousel6" card-type="alternate" />
    </section>

        </main>
</template>

<style scoped>
.brand img {
  max-height: min(8vw, 120px);
  object-fit: contain;
  object-position: center;
}
</style>
