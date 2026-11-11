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

const carousel1Ids = [1380, 2101, 2423];


// Fire all data fetches in parallel (categories, brands, carousels)
const categoriesPromise = useAsyncGql('getProductCategories', { first: 6 });
const brandsPromise = useAsyncGql('getProductBrands');
const carousel1Promise = useAsyncGql('getProducts', { include: carousel1Ids, first: 3 });




const [
  { data, error: categoriesError },
  { data: brandsData },
  { data: c1Data },



] = await Promise.all([
  categoriesPromise, brandsPromise,
  carousel1Promise
]);

const productCategories = data.value?.productCategories?.nodes || [];
const carousel1 = computed(() => orderNodesByInclude(c1Data.value?.products?.nodes || [], carousel1Ids));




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
        src="/images/banners/OPTSMOBVER.webp"
        alt="Our Promise the Service — direct service, spare parts in stock, fast repair time"
        loading="eager"
        fetchpriority="high"
        decoding="async"
        class="mt-4 w-full object-cover rounded-[30px] md:hidden"
      >
      <img
        src="/images/banners/OPTSSEPPICKV2.png"
        alt="Our Promise the Service — direct service, spare parts in stock, fast repair time"
        loading="eager"
        decoding="async"
        class="mt-6 hidden w-full h-auto object-cover rounded-[50px] md:block"
      >
      <div class="relative mt-4 md:mt-6 hidden md:block">
        <img
          src="/images/banners/nov_pick_banner_desk.webp"
          alt="November Pick — until 19 Nov or while stock lasts"
          loading="eager"
          decoding="async"
          class="w-full h-auto object-cover rounded-[50px]"
        >
        <NuxtLink
          to="/nov-pick"
          class="nov-pick-cta absolute left-3/4 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center whitespace-nowrap bg-white font-extrabold uppercase tracking-wide text-xs lg:text-sm xl:text-base px-5 py-2 lg:px-7 lg:py-2.5 rounded-full shadow-md hover:bg-white/90 transition-colors"
        >
          <span class="nov-pick-cta-label">Explore all promos | Shop now</span>
        </NuxtLink>
      </div>
      <div class="relative mt-4 md:hidden">
        <img
          src="/images/banners/nov_pick_banner_mob.webp"
          alt="November Pick — until 19 Nov or while stock lasts"
          loading="eager"
          decoding="async"
          class="w-full object-cover rounded-[30px]"
        >
        <NuxtLink
          to="/nov-pick"
          class="nov-pick-cta absolute bottom-[14%] left-1/2 -translate-x-1/2 inline-flex items-center whitespace-nowrap bg-white font-extrabold uppercase tracking-wide text-xs px-5 py-2.5 rounded-full shadow-md hover:bg-white/90 transition-colors"
        >
          <span class="nov-pick-cta-label">Explore all promos | Shop now</span>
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

    <div class="container">
      <NuxtLink to="/tv/lg-qned-miniled-4k-smart-tv-65-65qned72b6t" class="block mb-10">
        <img
          src="/images/hero/nov_pick/65QNED72B6T_DESKV6.webp"
          alt="LG TV QNED AI MiniLED 65 65QNED72B6T"
          loading="lazy"
          decoding="async"
          class="hidden md:block w-full object-cover rounded-[20px] border-2 border-black"
        >
        <img
          src="/images/hero/nov_pick/65QNED72B6T_MOBV6.webp"
          alt="LG TV QNED AI MiniLED 65 65QNED72B6T"
          loading="lazy"
          decoding="async"
          class="md:hidden w-full object-cover rounded-[20px] border-2 border-black"
        >
      </NuxtLink>
    </div>
<!-- 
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
    </div> -->




    <section class="py-16 container gap-y-4">
      <div class="text-center mb-8 md:mb-10 px-4">
        <p class="text-sm md:text-base font-semibold uppercase tracking-widest text-accent mb-2">
         NEW MONTH, NEW DEALS!
        </p>
        <h2 class="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900">
          Upgrade <span class="text-primary">Your Home with Amazing Savings!</span>
        </h2>
        <div class="flex items-center justify-center gap-3 mt-4" aria-hidden="true">
          <span class="h-px w-10 md:w-16 bg-accent/50" />
          <Icon name="twemoji:fireworks" size="20" class="text-accent" />
          <span class="h-px w-10 md:w-16 bg-accent/50" />
        </div>
      </div>
      <ProductCarousel :products="carousel1" card-type="alternate" />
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
