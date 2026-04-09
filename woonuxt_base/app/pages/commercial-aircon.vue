<template>
  <main class="business-page">
    <section class="bg-zinc-200 py-12 md:py-16 lg:py-20">
      <div class="container px-4">
        <h1 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
          Commercial Aircon
        </h1>
        <p class="text-gray-600 max-w-2xl">
          Professional commercial air conditioning solutions for businesses.
        </p>
      </div>
    </section>
    <section class="container px-4 py-12 md:py-16">
      <div class="prose prose-gray max-w-none">
        <p class="text-gray-600">
          Content placeholder for Commercial Aircon. Add your display content here.
        </p>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
const { baseUrl } = useAppConfig();

useSeoMeta({
  title: 'Commercial Air Conditioning',
  description: 'Professional commercial air conditioning solutions for businesses in Mauritius. Explore LG and leading-brand HVAC systems.',
  ogTitle: 'Commercial Air Conditioning',
  ogDescription: 'Professional commercial air conditioning solutions for businesses in Mauritius. Explore LG and leading-brand HVAC systems.',
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/commercial-aircon` }],
});
</script>

<style scoped>
.business-page {
  width: 100%;
  min-height: 100vh;
}
</style>
