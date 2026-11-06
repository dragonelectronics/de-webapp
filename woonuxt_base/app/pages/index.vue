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

const carousel1Ids = [643, 2413, 40, 3196];
const carousel2Ids = [2900, 511, 38, 2653];
const carousel3Ids = [2901, 4254, 4138, 574];
const carousel4Ids = [2902, 583, 628, 2094];
const carousel5Ids = [2903, 517, 678, 84];

// Fire all data fetches in parallel (categories, brands, carousels)
const categoriesPromise = useAsyncGql('getProductCategories', { first: 6 });
const brandsPromise = useAsyncGql('getProductBrands');
const carousel1Promise = useAsyncGql('getProducts', { include: carousel1Ids, first: 4 });
const carousel2Promise = useAsyncGql('getProducts', { include: carousel2Ids, first: 4 });
const carousel3Promise = useAsyncGql('getProducts', { include: carousel3Ids, first: 4 });
const carousel4Promise = useAsyncGql('getProducts', { include: carousel4Ids, first: 4 });
const carousel5Promise = useAsyncGql('getProducts', { include: carousel5Ids, first: 4 });


const [
  { data, error: categoriesError },
  { data: brandsData },
  { data: c1Data },
  { data: c2Data },
  { data: c3Data },
  { data: c4Data },
  { data: c5Data },

] = await Promise.all([
  categoriesPromise, brandsPromise,
  carousel1Promise, carousel2Promise, carousel3Promise, carousel4Promise, carousel5Promise,
]);

const productCategories = data.value?.productCategories?.nodes || [];
const carousel1 = computed(() => orderNodesByInclude(c1Data.value?.products?.nodes || [], carousel1Ids));
const carousel2 = computed(() => orderNodesByInclude(c2Data.value?.products?.nodes || [], carousel2Ids));
const carousel3 = computed(() => orderNodesByInclude(c3Data.value?.products?.nodes || [], carousel3Ids));
const carousel4 = computed(() => orderNodesByInclude(c4Data.value?.products?.nodes || [], carousel4Ids));
const carousel5 = computed(() => orderNodesByInclude(c5Data.value?.products?.nodes || [], carousel5Ids));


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
      <div class="relative mt-6 hidden md:block">
        <img
          src="/images/banners/nov_pick_banner_desk.webp"
          alt="November Pick — until 19 Nov or while stock lasts"
          loading="eager"
          fetchpriority="high"
          decoding="async"
          class="w-full h-auto object-cover rounded-[50px]"
        >
        <NuxtLink
          to="/nov-pick"
          class="nov-pick-cta absolute left-3/4 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center bg-white font-bold text-base lg:text-lg px-7 py-2.5 lg:px-9 lg:py-3 rounded-full shadow-md hover:bg-white/90 transition-colors"
        >
          <span class="nov-pick-cta-label">Shop Now</span>
        </NuxtLink>
      </div>
      <div class="relative mt-4 md:hidden">
        <img
          src="/images/banners/nov_pick_banner_mob.webp"
          alt="November Pick — until 19 Nov or while stock lasts"
          loading="eager"
          fetchpriority="high"
          decoding="async"
          class="w-full object-cover rounded-[30px]"
        >
        <NuxtLink
          to="/nov-pick"
          class="nov-pick-cta absolute bottom-[14%] left-1/2 -translate-x-1/2 inline-flex items-center bg-white font-bold text-base px-8 py-3 rounded-full shadow-md hover:bg-white/90 transition-colors"
        >
          <span class="nov-pick-cta-label">Shop Now</span>
        </NuxtLink>
      </div>
  </div>
  <!-- <HeroBannerCarouselV2 /> -->
  <HeroCarousel_No_White_Gap/>
    <!-- <NuxtLink to="/microwave/mw-convection/lg-solardom-microwave-grill-convection-steam-38l">
      <Banner 
        image-src="/images/hero/SOLARDOM_AFBUYNOW.webp"
        alt="S65TR"
        class="rounded-[140px]"
      />
    </NuxtLink> -->

    <!-- <div class="container">
      <NuxtLink to="/tv/lg-nano-uhd-ai-4k-smart-tv-50-50nu840b6la" class="block mb-10">
        <img
          src="/images/hero/oct-pick/50NU840B6LA_OCT_PICK_DESKv2.webp"
          alt="LG TV Nano UHD AI 50” 50NU840B6LA"
          loading="lazy"
          decoding="async"
          class="hidden md:block w-full object-cover rounded-[20px] border-2 border-black"
        >
        <img
          src="/images/hero/oct-pick/50NU840B6LA_OCT_PICK_MOBv2.webp"
          alt="LG TV Nano UHD AI 50” 50NU840B6LA"
          loading="lazy"
          decoding="async"
          class="md:hidden w-full object-cover rounded-[20px] border-2 border-black"
        >
      </NuxtLink>
    </div> -->

        <div class="container">
      <NuxtLink to="/dishwashers?filter=brand[lg]" class="block mb-10">
        <img
          src="/images/hero/GP/watercycledwv2.webp"
          alt="LG Dishwasher Save Water"
          loading="lazy"
          decoding="async"
          class="hidden md:block w-full object-cover rounded-[20px] border-2 border-black"
        >
        <img
          src="/images/hero/GP/watercycledwv2.webp"
          alt="LG Dishwasher Save Water"
          loading="lazy"
          decoding="async"
          class="md:hidden w-full object-cover rounded-[20px] border-2 border-black"
        >
      </NuxtLink>
    </div>

    <section class="py-16 container gap-y-4">
      <div class="text-center mb-8 md:mb-10 px-4">
        <p class="text-sm md:text-base font-semibold uppercase tracking-widest text-accent mb-2">
          CELEBRATING 62 YEARS WITH BIG SAVINGS!
        </p>
        <h2 class="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900">
          Celebrate With <span class="text-primary">Exclusive Offers</span> on Your Favourite Product
        </h2>
        <div class="flex items-center justify-center gap-3 mt-4" aria-hidden="true">
          <span class="h-px w-10 md:w-16 bg-accent/50" />
          <Icon name="twemoji:fireworks" size="20" class="text-accent" />
          <span class="h-px w-10 md:w-16 bg-accent/50" />
        </div>
      </div>
      <ProductCarousel :products="carousel1" card-type="alternate" />
    </section>


    <div class="container">
      <NuxtLink to="/menu-aircon?filter=category[dualcool-vm-series]" class="block mb-10">
        <img
          src="/images/hero/GP/VMSERIES_GP_DESKv9.webp"
          alt="LG Air Conditioner Wall Mounted DUALCOOL Inverter"
          loading="lazy"
          decoding="async"
          class="hidden md:block w-full object-cover rounded-[20px] border-2 border-black"
        >
        <img
          src="/images/hero/GP/VMSERIES_GP_MOBv8.webp"
          alt="LG Air Conditioner Wall Mounted DUALCOOL Inverter"
          loading="lazy"
          decoding="async"
          class="md:hidden w-full object-cover rounded-[20px] border-2 border-black"
        >
      </NuxtLink>
    </div>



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


    <HomepagePromoBanners />

    <!-- <div class="container">
      <NuxtLink to="https://api.whatsapp.com/send/?phone=23052881888&text&type=phone_number&app_absent=0" class="block mb-10">
        <img
          src="/images/hero/300726/HERO_BANNER_CRT_DESK.webp"
          alt="Whatsapp CRT"
          loading="lazy"
          decoding="async"
          class="hidden md:block w-full object-cover rounded-[60px]"
        >
        <img
          src="/images/hero/300726/HERO_BANNER_CRT_MOB.webp"
          alt="Whatsapp CRT"
          loading="lazy"
          decoding="async"
          class="md:hidden w-full object-cover rounded-[60px]"
        >
      </NuxtLink>
    </div> -->



    <!-- Temporary hide the sections below -->
  <ProductCategories />

<!-- Shop by Brands Section -->
<section class="py-16 bg-white">
  <div class="container mx-auto px-4">
    <div class="text-center mb-8 md:mb-12">
      <h2 class="text-xl md:text-2xl lg:text-3xl font-bold mb-4 text-gray-900 px-4">Shop by Brand</h2>
    </div> 
    
    <!-- Brands Grid -->
    <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 max-w-7xl mx-auto">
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
  
</section> 
        </main>
</template>

<style scoped>
.brand img {
  max-height: min(8vw, 120px);
  object-fit: contain;
  object-position: center;
}

/* Shine sweep across the promo button */
.nov-pick-cta {
  overflow: hidden;
}

.nov-pick-cta-label {
  background-image: linear-gradient(100deg, #a01c48 0%, #e32e2c 55%, #e77624 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.nov-pick-cta::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: -70%;
  width: 45%;
  background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.9), transparent);
  transform: skewX(-18deg);
  animation: nov-pick-shine 2.8s ease-in-out infinite;
}

@keyframes nov-pick-shine {
  0%, 50% { left: -70%; }
  80%, 100% { left: 140%; }
}

@media (prefers-reduced-motion: reduce) {
  .nov-pick-cta::after {
    animation: none;
  }
}
</style>
