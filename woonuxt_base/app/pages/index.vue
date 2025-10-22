<script lang="ts" setup>
import { ProductsOrderByEnum } from '#woo';
const { siteName, description, shortDescription, siteImage } = useAppConfig();

const { data, error: categoriesError } = await useAsyncGql('getProductCategories', { first: 6 });
const productCategories = data.value?.productCategories?.nodes || [];

if (categoriesError.value) {
  console.error('Error loading product categories:', categoriesError.value);
}

// Fetch products for the carousels
const { data: featuredData } = await useAsyncGql('getProducts', { featured: true, limit: 8, orderby: 'RATING' });
const featuredProducts = computed(() => featuredData.value?.products?.nodes);

const { data: washingMachineData } = await useAsyncGql('getProducts', { slug: ['washing-machine-dryer'], first: 8, orderby: 'DATE' });
const washingMachineProducts = computed(() => washingMachineData.value?.products?.nodes);

const { data: vacuumData } = await useAsyncGql('getProducts', { slug: ['vacuum-cleaner'], first: 8, orderby: 'DATE' });
const vacuumProducts = computed(() => vacuumData.value?.products?.nodes);

// Brands data
const brands = [
  {
    name: 'LG',
    logo: '/images/brand_logos/LG_logo.avif'
  },
  {
    name: 'Ariston',
    logo: '/images/brand_logos/Ariston_logo.avif'
  },
  {
    name: 'Ufesa',
    logo: '/images/brand_logos/Ufesa_logo.avif'
  },
  {
    name: 'Turbo Air',
    logo: '/images/brand_logos/Turboair_logo.avif'
  }
];

useSeoMeta({
  title: `Home`,
  ogTitle: siteName,
  description: description,
  ogDescription: shortDescription,
  ogImage: siteImage,
  twitterCard: `summary_large_image`,
});
</script>

<template>
  <main>
    <div class=" container mx-auto w-full">
 <img src="/images/banners/OPTSSEPPICKV2.png" alt="FAQ Image" class="h-full object-cover flex justify-center items-center">
  </div>
  <HeroBannerCarouselV2 />

  <ProductCategories />

  <!-- Shop by Brands Section -->
  <section class="py-16 bg-white">
    <div class="container mx-auto px-4">
      <div class="text-center mb-8 md:mb-12">
        <h2 class="text-xl md:text-2xl lg:text-3xl font-bold mb-4 text-gray-900 px-4">Shop by Brands</h2>
      </div>
      
      <!-- Brands Grid -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto">
        <div 
          v-for="brand in brands" 
          :key="brand.name"
          class="bg-stone-50 rounded-lg shadow-sm p-6 md:p-8 hover:shadow-md transition-all duration-300 cursor-pointer hover:-translate-y-1 flex items-center justify-center"
        >
          <img 
            :src="brand.logo" 
            :alt="brand.name"
            class="w-full h-20 md:h-24 object-contain"
          />
        </div>
      </div>
    </div>
  </section>

    <Banner 
      image-src="/images/banners/Airconbanner.avif"
      alt="60 Years Anniversary Banner"
      class="rounded-[140px]"
    />
    <section class="py-16 container gap-y-4">
      <ProductCarousel
        v-if="featuredProducts"
        :products="featuredProducts"
        card-type="alternate"
      />
    </section>

  <!-- Promotional Deals Section -->
  <section class="py-8 md:py-16 bg-gray-50">
    <div class="container mx-auto px-4">
      <div class="text-center mb-8 md:mb-12">
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 text-gray-900">Special Offers</h2>
        <p class="text-base md:text-lg text-gray-600">Don't miss out on our latest deals and promotions</p>
      </div>
      
      <!-- Promo Cards Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <PromoCard
          image-src="/images/for-pcards/HS_TopDeals_September_640x640.avif"
          heading="Save 30-56% on select home appliances"
          button-text="Shop Now"
          link="/products"
        />
        
        <PromoCard
          image-src="/images/for-pcards/MS_Best_Monitor_deal_Ultragear_OCT_1080x1080.webp"
          heading="Save up to 40% on select LG monitors"
          button-text="Shop Now"
          link="/products"
        />
        
        <PromoCard
          image-src="/images/for-pcards/MS_REF_BOGO_SEPTEMBER_640x640.avif"
          heading="FREE Single door fridge with french door refrigerator purchase"
          button-text="Shop Now"
          link="/products"
        />
        
        <PromoCard
          image-src="/images/for-pcards/MS_OLED_QNED_Lifes_Good_Deal_days-v4_1080x1080.avif"
          heading="Save up to 40% on select ultra-large 2025 LG TVs"
          button-text="Shop Now"
          link="/products"
        />
      </div>
    </div>
  </section>

    <Banner 
  image-src="/images/banners/2025_Vacuum-Cleaners-NEW-CordZero_MB_D_1600x600.avif"
  heading="Powerful everyday cleaning with the NEW CordZero™ 3"
  paragraph="Go beyond routine cleaning with the new, powerful LG CordZero™ Q3 Cordless Stick Vacuum - featuring AUto Multi-Surface Dettect Dual Floor Max™ Lite Nozzle and 5-Step Filtration."
  button-text="Shop Now"
  content-position="left"
  verticalAlign="center"
  text-color="light"
  button-variant="accent"
  @button-click="() => navigateTo('/shop')"
/>
    
      <section class="py-16 container gap-y-4">
    <ProductCarousel
        v-if="vacuumProducts"
        :products="vacuumProducts"
        card-type="alternate"
      />
      </section>

  <!-- Expert Chat Section -->
  <section class="py-8 md:py-16">
    <div class="container mx-auto px-4">
      <div class="bg-gradient-to-r from-gray-100 to-white rounded-3xl md:rounded-[60px] overflow-hidden shadow-lg">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-0 items-center">
          <!-- Left: Image -->
          <div class="order-2 md:order-1 p-6 md:p-8 lg:p-12">
            <img 
              src="/images/banners/2024_XBU_-Generic-HP-Banner-776x320.avif" 
              alt="LG Product Expert Chat" 
              class="w-full h-auto rounded-2xl object-cover"
            />
          </div>
          
          <!-- Right: Content -->
          <div class="order-1 md:order-2 p-6 md:p-8 lg:p-12">
            <div class="max-w-lg">
              <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 md:mb-6 text-gray-900">
                Our Customer Relationship Team are available to chat right now
              </h2>
              
              <p class="text-base md:text-lg text-gray-700 mb-6 md:mb-8 leading-relaxed">
                Whether you are just starting your research or have narrowed down your search, Dragon Electronics Customer Relationship Team are available to help you find the product that is right for you.
              </p>
              
              <button 
                class="bg-accent text-white px-8 py-3 md:px-10 md:py-4 rounded-lg font-semibold text-base md:text-lg hover:bg-accent-dark transition-colors duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
                @click="() => navigateTo('/contact')"
              >
                Start Chat
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- <section id="all-faqs" class="flex flex-row container mb-12">
            <FAQ
              title="Frequently Asked Questions"
              :max-items="5"
              :show-categories="false"
              :show-search="false"
            />
          </section> -->
        </main>
</template>

<style scoped>
.brand img {
  max-height: min(8vw, 120px);
  object-fit: contain;
  object-position: center;
}
</style>
