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
    <div class="container mx-auto w-full mt-8 md:mt-0">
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
<!-- 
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
/> -->
    
      <section class="md:py-16 container gap-y-4">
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
          <div class="order-1 md:order-1 p-6 md:p-8 lg:p-12">
            <img 
              src="/images/banners/CRT_TEAM_DE.jpg" 
              alt="LG Product Expert Chat" 
              class="w-full h-auto rounded-2xl object-cover"
            />
          </div>
          
          <!-- Right: Content -->
          <div class="order-2 md:order-2 p-6 md:p-8 lg:p-12">
            <div class="max-w-lg">
              <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 md:mb-6 text-gray-900">
                Our Customer Relationship Team are available to chat right now
              </h2>
              
              <p class="text-base md:text-lg text-gray-700 mb-6 md:mb-8 leading-relaxed">
                Whether you are just starting your research or have narrowed down your search, Dragon Electronics Customer Relationship Team are available to help you find the product that is right for you.
              </p>
              
              <button 
                class="bg-[#25D366] text-white px-8 py-3 md:px-10 md:py-4 rounded-lg font-semibold text-base md:text-lg hover:bg-[#128C7E] transition-colors duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all flex items-center gap-2 justify-center"
                @click="() => navigateTo('/contact')"
              >
                <svg 
                  class="w-5 h-5 md:w-6 md:h-6" 
                  fill="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
                WhatsApp Us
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
