<template>
  <main class="about-page">
    <CompanyStory />
  </main>
</template>

<script setup>
const { baseUrl } = useAppConfig();
const siteOgImage = useSiteOgImage();

useSeoMeta({
  title: 'About Us',
  description: 'Discover the remarkable story of Dragon Electronics — from our humble beginnings in 1964 to becoming Mauritius\' leading electronics distributor.',
  ogTitle: 'About Us',
  ogDescription: 'Discover the remarkable story of Dragon Electronics — from our humble beginnings in 1964 to becoming Mauritius\' leading electronics distributor.',
  ogImage: siteOgImage,
  twitterImage: siteOgImage,
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/about` }],
});
</script>

<style scoped>
.about-page {
  width: 100%;
  min-height: 100vh;
}
</style>

