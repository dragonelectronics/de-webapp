<script lang="ts" setup>
const { siteName, description, shortDescription, siteImage } = useAppConfig();

const { data, error: categoriesError } = await useAsyncGql('getProductCategories', { first: 6 });
const productCategories = data.value?.productCategories?.nodes || [];

if (categoriesError.value) {
  console.error('Error loading product categories:', categoriesError.value);
}


// Fetch brands from GraphQL
const { data: brandsData } = await useAsyncGql('getProductBrands');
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
  description: description,
  ogDescription: shortDescription,
  twitterCard: `summary_large_image`,
});
useHead({
  link: [{ rel: 'canonical', href: baseUrl }],
});
</script>

<template>
  <main>
    <div class="container mx-auto w-full mt-8 md:mt-0">
 <img src="/images/banners/OPTSSEPPICKV2.png" alt="FAQ Image" class="mt-6 h-full object-cover flex justify-center items-center">
  </div>
  <HeroBannerCarouselV2 />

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
          class="bg-stone-50 rounded-lg shadow-sm p-6 md:p-8 hover:shadow-md transition-all duration-300 cursor-pointer hover:-translate-y-1 flex items-center justify-center"
        >
          <img
            :src="brand.logo"
            :alt="brand.name"
            class="w-full h-20 md:h-24 object-contain"
          />
        </a>
      </div>
    </div>
  </section>

    <Banner 
      image-src="/images/banners/SolardomBannerDesktop.avif"
      alt="SolarDom Banner"
      class="rounded-[140px]"
    />
    <section class="py-16 container gap-y-4">
      <!-- <ProductCarousel
        featured
        :limit="8"
        orderby="RATING"
        card-type="alternate"
      /> -->
<ProductCarousel
  category-slug="microwave"
  :first="8"
  orderby="DATE"
  card-type="alternate"
/>
    </section>

    <!-- Promotional Deals Section -->
  <!-- <section class="container mb-8">
    <div class="container mx-auto px-4">
      <div class="text-center mb-8 md:mb-12">
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 text-gray-900">Special Offers</h2>
        <p class="text-base md:text-lg text-gray-600">Don't miss out on our latest deals and promotions</p>
      </div>
       -->
      <!-- Promo Cards Grid -->
      <!-- <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">

        <PromoCard
          image-src="/images/callout-cards/aristonhobpromo.avif"
          heading="Save up to 40% on select LG monitors"
          button-text="Shop Now"
          link="/products"
        />
        
        <PromoCard
          image-src="/images/callout-cards/magicremotefeatures.avif"
          heading="Save up to 40% on select LG monitors"
          button-text="Shop Now"
          link="/products"
        />
        
        <PromoCard
          image-src="/images/callout-cards/wearehiring.avif"
          heading="Save up to 40% on select ultra-large 2025 LG TVs"
          button-text="Shop Now"
          link="/products"
        />

        <PromoCard
          image-src="/images/callout-cards/CARE&MAINTENACE.avif"
          heading="Save 30-56% on select home appliances"
          button-text="Shop Now"
          link="/products"
        />
      </div>
    </div>
  </section> -->
    <!-- Category Carousels -->
    <section class="container gap-y-4">
      <ProductCarousel
        category-slug="vacuum-cleaner"
        :first="8"
        orderby="DATE"
        card-type="alternate"
        :slidesPerView="4"
      />
    </section>
    
    <!-- Add more carousels easily - just copy the section above and change the category-slug! -->
    <!-- Example for microwave:
    <section class="container gap-y-4">
      <ProductCarousel
        category-slug="microwave"
        :first="8"
        orderby="DATE"
        card-type="alternate"
      />
    </section>
    -->

        </main>
</template>

<style scoped>
.brand img {
  max-height: min(8vw, 120px);
  object-fit: contain;
  object-position: center;
}
</style>
