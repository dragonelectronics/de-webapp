<script lang="ts" setup>
import { ProductsOrderByEnum } from '#woo';
const { siteName, description, shortDescription, siteImage } = useAppConfig();

const { data, error: categoriesError } = await useAsyncGql('getProductCategories', { first: 6 });
const productCategories = data.value?.productCategories?.nodes || [];

if (categoriesError.value) {
  console.error('Error loading product categories:', categoriesError.value);
}

const { data: productData, error: productsError } = await useAsyncGql('getProducts', { first: 6, orderby: ProductsOrderByEnum.DATE });
const popularProducts = productData.value?.products?.nodes || [];

if (productsError.value) {
  console.error('Error loading popular products:', productsError.value);
}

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
    <Banner 
      image-src="/images/banners/Airconbanner.png"
      alt="60 Years Anniversary Banner"
    />
    <section class="py-16 container gap-y-4">
      <ProductCarousel 
        :featured="true"
        :limit="8"
        order-by="RATING"
        card-type="alternate"
      />
    </section>

      <Banner 
      image-src="/images/banners/SaveEnergy-WLPproduct banner_F4V5VYP2T.jpg"
      alt="60 Years Anniversary Banner"
    />
    <section class="py-16 container gap-y-4">
    <ProductCarousel 
    
        :category-slugs="['washing-machine-dryer']"
        :limit="8"
        card-type="alternate"
        :slides-per-view="1"
        order-by="DATE"
      />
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
        :category-slugs="['vacuum-cleaner']"
        :limit="8"
        order-by="DATE"
        card-type="alternate"
      />
      </section>
  
  <section id="all-faqs" class="flex flex-row container mb-12">
            <FAQ
              title="Frequently Asked Questions"
              :max-items="5"
              :show-categories="false"
              :show-search="false"
            />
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
