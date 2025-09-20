<template>
  <div class="space-y-16">
    <!-- Example 1: Latest Products (Current behavior) -->
    <section>
      <h2 class="text-2xl font-bold mb-4">Latest Products</h2>
      <ProductCarousel :products="latestProducts" />
    </section>

    <!-- Example 2: Products from Specific Categories -->
    <section>
      <h2 class="text-2xl font-bold mb-4">Electronics & Accessories</h2>
      <ProductCarousel 
        :category-slugs="['electronics', 'accessories']"
        :limit="8"
        order-by="RATING"
      />
    </section>

    <!-- Example 3: Products with Specific Tags -->
    <section>
      <h2 class="text-2xl font-bold mb-4">Featured Products</h2>
      <ProductCarousel 
        :tag-slugs="['featured', 'bestseller']"
        :limit="6"
        order-by="POPULARITY"
      />
    </section>

    <!-- Example 4: Specific Product IDs -->
    <section>
      <h2 class="text-2xl font-bold mb-4">Handpicked Products</h2>
      <ProductCarousel 
        :product-ids="['123', '456', '789', '101']"
        :limit="4"
        :navigation="false"
        :pagination="true"
      />
    </section>

    <!-- Example 5: Exclude Specific Products -->
    <section>
      <h2 class="text-2xl font-bold mb-4">All Products Except Out of Stock</h2>
      <ProductCarousel 
        :exclude-ids="['999', '888']"
        :limit="10"
        order-by="DATE"
        :autoplay="{ delay: 3000 }"
      />
    </section>

    <!-- Example 6: Mixed Filtering -->
    <section>
      <h2 class="text-2xl font-bold mb-4">Premium Electronics (No Accessories)</h2>
      <ProductCarousel 
        :category-slugs="['electronics']"
        :exclude-ids="['accessory-1', 'accessory-2']"
        :limit="6"
        order-by="PRICE"
        order="DESC"
        :loop="true"
      />
    </section>

    <!-- Example 7: Mobile-Optimized Carousel -->
    <section>
      <h2 class="text-2xl font-bold mb-4">Mobile Specials</h2>
      <ProductCarousel 
        :category-slugs="['mobile', 'smartphones']"
        :limit="5"
        :slides-per-view="'auto'"
        :space-between="16"
        :breakpoints="{
          320: { slidesPerView: 1, spaceBetween: 16 },
          768: { slidesPerView: 2, spaceBetween: 24 },
          1024: { slidesPerView: 3, spaceBetween: 32 }
        }"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
// Example data - in real usage, you'd fetch this from your API
const latestProducts = ref([
  // Your product data here
]);
</script>

