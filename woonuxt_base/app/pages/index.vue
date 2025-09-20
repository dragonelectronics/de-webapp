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
    <HeroBannerCarousel />

  <ProductCategories />
    <Banner 
      image-src="/images/banners/AFTERIDP2024DEBANNER.jpg"
      alt="60 Years Anniversary Banner"
    />
    <section class="py-16 container gap-y-4">
      <h2 class="text-2xl text-center font-bold mb-4">New Arrivals</h2>
      <ProductCarousel 
        :featured="true"
        :limit="4"
        order-by="RATING"
      />
    </section>

      <Banner 
      image-src="/images/banners/SaveEnergy-WLPproduct banner_F4V5VYP2T.jpg"
      alt="60 Years Anniversary Banner"
    />
    <section class="py-16 container gap-y-4">
    <ProductCarousel 
        :category-slugs="['washing-machine-dryer']"
        :limit="4"
        order-by="DATE"
      />
      </section>

      <section class="py-16 container gap-y-4">
    <ProductCarousel 
        :category-slugs="['vacuum-cleaner']"
        :limit="8"
        order-by="DATE"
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
