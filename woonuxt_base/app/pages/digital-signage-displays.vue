<template>
  <main class="business-page">
    <section class="bg-zinc-200 py-12 md:py-16 lg:py-20">
      <div class="container px-4">
        <h1 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
          Digital Signage & Displays
        </h1>
        <p class="text-gray-600 max-w-2xl">
          Interactive displays and digital signage solutions for modern businesses.
        </p>
      </div>
    </section>
    <section class="container px-4 py-12 md:py-16">
      <div class="prose prose-gray max-w-none">
        <p class="text-gray-600">
          Content placeholder for Digital Signage & Displays. Add your display content here.
        </p>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
const { baseUrl } = useAppConfig();

useSeoMeta({
  title: 'Digital Signage & Displays',
  description: 'Interactive displays and digital signage solutions for modern businesses in Mauritius.',
  ogTitle: 'Digital Signage & Displays',
  ogDescription: 'Interactive displays and digital signage solutions for modern businesses in Mauritius.',
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/digital-signage-displays` }],
});
</script>

<style scoped>
.business-page {
  width: 100%;
  min-height: 100vh;
}
</style>
