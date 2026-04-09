<template>
  <main class="business-page">
    <!-- Breadcrumbs -->
    <div class="container px-4 pt-4 pb-2">
      <nav class="text-sm text-gray-500">
        <NuxtLink to="/" class="hover:text-primary transition-colors">Home</NuxtLink>
        <span class="mx-1">/</span>
        <span class="text-gray-800">Commercial Laundry</span>
      </nav>
    </div>

    <!-- Hero Section -->
    <section class="py-12 md:py-16 lg:py-20">
      <div class="container px-4 text-center">
        <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
          Commercial Laundry
        </h1>
        <p class="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
          Designed to provide effective laundry solutions for even the largest buildings and facilities. 
          Our industrial washers and dryers are ideal for industrial facilities such as factories and store-front businesses alike.
        </p>
      </div>
    </section>

    <!-- Commercial Laundry System - background image with text overlay -->
    <section class="container relative min-h-[320px] md:min-h-[400px] lg:min-h-[600px] overflow-hidden">
      <div class="absolute inset-0 bg-gray-200">
        <img
          src="/images/business/commercial-laundry-system.avif"
          alt=""
          class="w-full h-full object-cover"
          onerror="this.style.display='none'"
        />
      </div>
      <div class="absolute inset-0 flex items-center justify-center z-10">
        <div class="container px-4 md:px-6 lg:px-8">
          <div class="max-w-xl ml-4 md:ml-6 lg:ml-8">
          <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Commercial Laundry System
          </h2>
          <p class="text-base md:text-lg text-gray-600">
            When you choose our Commercial Laundry System, you get a total laundry solution including 
            the most suitable equipment and full support for your business.
          </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Product Category Cards - 2-col grid -->
    <section class="py-12 md:py-16 lg:py-20">
      <div class="container px-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
          <NuxtLink
            to="/washing-machine-dryer"
            class="group bg-white rounded-lg border border-gray-200 p-6 md:p-8 text-center hover:shadow-lg hover:border-primary/30 transition-all"
          >
            <h3 class="text-xl md:text-2xl font-bold text-gray-900 mb-4 group-hover:text-primary transition-colors">
              Commercial Washer
            </h3>
            <div class="aspect-square max-w-xs mx-auto rounded-lg overflow-hidden">
              <img
                src="/images/business/commercial-washer.avif"
                alt="Commercial washer"
                class="w-full h-full object-contain p-4"
                onerror="this.style.display='none'"
              />
            </div>
          </NuxtLink>
          <NuxtLink
            to="/washing-machine-dryer"
            class="group bg-white rounded-lg border border-gray-200 p-6 md:p-8 text-center hover:shadow-lg hover:border-primary/30 transition-all"
          >
            <h3 class="text-xl md:text-2xl font-bold text-gray-900 mb-4 group-hover:text-primary transition-colors">
              Commercial Dryer
            </h3>
            <div class="aspect-square max-w-xs mx-auto rounded-lg overflow-hidden">
              <!-- Add image at /images/business/commercial-dryer.jpg -->
              <img
                src="/images/business/commercial-dryer.avif"
                alt="Commercial dryer"
                class="w-full h-full object-contain p-4"
                onerror="this.style.display='none'"
              />
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Featured Product - Giant-C+ (full-width image + overlay) -->
    <section class="container relative py-12 md:py-16 lg:py-24 overflow-hidden">
      <div class="absolute inset-0 bg-gray-200">
        <!-- Replace with actual image: /images/business/giant-c-plus.jpg -->
        <img
          src="/images/business/giant-c-plus.avif"
          alt="Giant-C+ commercial laundry"
          class="w-full h-full object-cover"
          onerror="this.style.display='none'"
        />
      </div>
      <div class="absolute inset-0 " />
      <div class="container px-4 md:px-6 lg:px-8 relative z-10 flex items-center min-h-[280px] md:min-h-[320px] lg:min-h-[600px]">
        <div class="max-w-xl ml-4 md:ml-6 lg:ml-8">
          <h3 class="text-3xl md:text-4xl lg:text-5xl font-bold mb-3">
            Giant-C+
          </h3>
          <p class="text-base md:text-lg">
            The Giant-C+ is the best solution for your business. Save costs and space with high efficiency 
            and easy installation. Make money on LG reliability. More customers will visit your laundry room!
          </p>
        </div>
      </div>
    </section>

    <!-- CTA / Footer text -->
    <section class="bg-white py-12 md:py-16">
      <div class="container px-4">
        <p class="text-base md:text-lg text-gray-600 max-w-3xl mx-auto text-center">
          Designed with the latest technology, our range of commercial washers and dryers will give your 
          clients quality clean clothes and leave them feeling fresher than ever. Browse our range of 
          professional laundry machines, discover their innovative features and find your perfect laundry solution today.
        </p>
        <div class="mt-8 text-center">
          <NuxtLink
            to="/contact"
            class="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Contact Us
          </NuxtLink>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
const { baseUrl } = useAppConfig();

useSeoMeta({
  title: 'Commercial Laundry',
  description: 'Commercial laundry equipment and solutions for your business. Industrial washers and dryers for factories and store-front businesses in Mauritius.',
  ogTitle: 'Commercial Laundry',
  ogDescription: 'Commercial laundry equipment and solutions for your business. Industrial washers and dryers for factories and store-front businesses in Mauritius.',
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/commercial-laundry` }],
});
</script>

<style scoped>
.business-page {
  width: 100%;
  min-height: 100vh;
}
</style>
