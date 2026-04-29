<template>
  <main class="business-page bg-[#F5F1E8]">

    <!-- Hero Section -->
    <section class="bg-white">
      <div class="relative overflow-hidden" style="aspect-ratio: 21/8; min-height: 220px;">
        <img
          src="/images/business/Air_Conditionner/Introduction_AC_BANNER.png"
          alt="LG Commercial Air Conditioner"
          class="w-full h-full object-cover"
          loading="eager"
          fetchpriority="high"
          decoding="async"
        />
        <div class="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-transparent" />
        <div class="absolute bottom-6 md:bottom-10 lg:bottom-14 left-0 right-0 container px-4 mx-auto">
          <h1 class="text-2xl md:text-4xl lg:text-5xl font-bold text-white leading-tight">
            LG Commercial<br>Air Conditioner
          </h1>
        </div>
      </div>
      <!-- Description below banner -->
      <div class="container px-4 mx-auto py-8 md:py-10">
        <p class="text-gray-600 text-base md:text-lg leading-relaxed max-w-3xl">
          LG industrial commercial air conditioners are engineered to deliver powerful, energy-efficient cooling
          for large-scale environments such as factories, offices, and retail spaces. Designed with advanced
          inverter technology and intelligent control systems, they ensure consistent performance,
          reduced energy consumption, and reliable operation even under demanding conditions.
        </p>
        <div class="flex flex-wrap gap-4 mt-6">
          <a
            href="https://wa.me/23052520622"
            target="_blank"
            class="inline-flex items-center px-6 py-3 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors"
          >
            <Icon name="ion:logo-whatsapp" class="mr-2 w-5 h-5" />
            Contact Us
          </a>
        </div>
      </div>
    </section>

    <!-- Why LG Commercial Air Conditioner -->
    <section class="py-12 md:py-16 lg:py-20">
      <div class="container px-4 mx-auto">
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-12">
          Why LG Commercial Air Conditioner
        </h2>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          <div
            v-for="feature in features"
            :key="feature.title"
            class="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow text-center"
          >
            <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <img
                :src="feature.icon"
                :alt="feature.title"
                class="w-9 h-9 object-contain"
                loading="lazy"
                decoding="async"
              />
            </div>
            <h3 class="text-base font-bold text-gray-900">{{ feature.title }}</h3>
          </div>
        </div>
      </div>
    </section>

    <!-- Our Commercial Air Conditioner -->
    <section class="py-12 md:py-16 lg:py-20 bg-white">
      <div class="container px-4 mx-auto">
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-10">
          Our Commercial Air Conditioner
        </h2>

        <!-- Multi Split - Multi F Featured Card -->
        <div class="rounded-3xl overflow-hidden bg-white mb-8">
          <div class="grid grid-cols-1 lg:grid-cols-2">
            <div class="p-8 md:p-10 flex flex-col justify-center space-y-4 order-2 lg:order-1">
              <h3 class="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900">Multi Split - Multi F</h3>
              <p class="text-gray-600 leading-relaxed text-sm md:text-base">
                A Multi Split System is a space-efficient and high-performance air conditioning solution
                that uses a single outdoor unit to power multiple indoor units at the same time.
                It delivers an ideal balance of compact design, modern aesthetics, and energy efficiency.
              </p>
              <div class="pt-2">
                <a
                  href="/B2Bdatasheets/Commercial_Aircon/R32 Multi F brochure.pdf"
                  download
                  class="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors"
                >
                  <Icon name="ion:download-outline" class="w-5 h-5" />
                  Explore the Catalogue
                </a>
              </div>
            </div>
            <div class="order-1 lg:order-2 aspect-[4/3] lg:aspect-auto overflow-hidden">
              <img
                src="/images/business/Air_Conditionner/Multi_Split_Banner.png"
                alt="Multi Split - Multi F"
                class="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>

        <!-- Indoor Unit Type Thumbnails -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div
            v-for="unit in unitTypes"
            :key="unit.name"
            class="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100 flex flex-col items-center gap-3 hover:shadow-md transition-shadow"
          >
            <div class="w-full aspect-square flex items-center justify-center p-3">
              <img
                :src="unit.image"
                :alt="unit.name"
                class="max-w-full max-h-full object-contain"
                loading="lazy"
                decoding="async"
              />
            </div>
            <p class="text-sm font-semibold text-gray-700 text-center">{{ unit.name }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- LG MULTI V5 Statement -->
    <section class="py-12 md:py-16 lg:py-20">
      <div class="container px-4 mx-auto text-center">
        <p class="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 leading-snug">
          <span class="text-primary">LG MULTI V5</span> is one of the most
          <span class="text-primary">Energy Efficient</span><br>
          and <span class="text-primary">Performant VRF</span> on the Market
        </p>
      </div>
    </section>

    <!-- VRF: MULTI V Banner -->
    <section id="vrf-multi-v" class="relative overflow-hidden mx-4 md:mx-8 lg:mx-16 rounded-3xl mb-12 md:mb-20">
      <div class="relative overflow-hidden" style="aspect-ratio: 21/9; min-height: 260px;">
        <img
          src="/images/business/Air_Conditionner/VRF_MULTI_V_banner.png"
          alt="VRF MULTI V"
          class="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
        />
        <div class="absolute inset-0" />
        <div class="absolute inset-0 flex items-end md:items-center pb-6 md:pb-0">
          <div class="px-8 md:px-12 lg:px-16 max-w-xl space-y-3">
            <h2 class="text-xl md:text-3xl lg:text-4xl font-bold text-white">VRF: MULTI V</h2>
            <p class="text-white/85 text-sm md:text-base leading-relaxed hidden md:block">
              The LG MULTI V 5 is a comprehensive air conditioning solution designed for high-rise buildings,
              integrating advanced technologies to deliver optimal performance. It ensures maximum energy efficiency
              while reducing operational costs, and its Dual Sensing Control intelligently monitors both humidity
              and temperature for enhanced comfort and control.
            </p>
            <a
              href="https://youtu.be/KbeC-_JMHFI"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Icon name="ion:play-circle-outline" class="w-5 h-5" />
              View Video
            </a>
          </div>
        </div>
      </div>
      <!-- Description visible on mobile below the banner -->
      <div class="bg-gray-900 px-6 py-5 md:hidden">
        <p class="text-gray-300 text-sm leading-relaxed">
          The LG MULTI V 5 is a comprehensive air conditioning solution designed for high-rise buildings,
          integrating advanced technologies to deliver optimal performance. It ensures maximum energy efficiency
          while reducing operational costs, and its Dual Sensing Control intelligently monitors both humidity
          and temperature for enhanced comfort and control.
        </p>
      </div>
    </section>

    <!-- Disclaimer -->
    <div class="container px-4 mx-auto pb-4">
      <p class="text-xs text-gray-400 text-center italic">*All images on this page are for illustrative purposes only</p>
    </div>

    <!-- Contact Section -->
    <section class="py-12 md:py-16 lg:py-20 bg-gradient-to-br from-green-600 to-green-700">
      <div class="container px-4 mx-auto text-center">
        <Icon name="ion:logo-whatsapp" class="w-16 h-16 text-white mx-auto mb-6" />
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4">
          Connect with Dragon Electronics Business Team
        </h2>
        <p class="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
          If you'd like to know more about our commercial air conditioning solutions, our team is always happy to assist you.
        </p>
        <a
          href="https://wa.me/23052520622"
          target="_blank"
          class="inline-flex items-center px-8 py-4 bg-white text-green-700 font-bold rounded-full hover:bg-green-50 transition-colors text-lg shadow-xl"
        >
          <Icon name="ion:logo-whatsapp" class="mr-3 w-6 h-6" />
          Contact Us
        </a>
      </div>
    </section>

  </main>
</template>

<script setup lang="ts">
const { baseUrl } = useAppConfig();

const features = [
  {
    title: 'Durability',
    icon: '/images/business/Air_Conditionner/Icons/Durability.png',
  },
  {
    title: 'Reliability',
    icon: '/images/business/Air_Conditionner/Icons/Reliability.png',
  },
  {
    title: 'Energy Efficiency',
    icon: '/images/business/Air_Conditionner/Icons/Energy_Efficiency.png',
  },
  {
    title: 'Smart Control',
    icon: '/images/business/Air_Conditionner/Icons/Smart_Control.png',
  },
];

const unitTypes = [
  {
    name: 'Wall Mounted',
    image: '/images/business/Air_Conditionner/Wall_mounted.png',
  },
  {
    name: '1-Way Cassette',
    image: '/images/business/Air_Conditionner/1-Way_Cassette.png',
  },
  {
    name: '4-Way Cassette',
    image: '/images/business/Air_Conditionner/4-Way_Cassette.png',
  },
  {
    name: 'Concealed Ducted',
    image: '/images/business/Air_Conditionner/Concealed_Ducted.png',
  },
];

useSeoMeta({
  title: 'Commercial Air Conditioner - LG Business Solutions',
  description: 'Explore LG commercial air conditioning solutions including Multi Split systems and VRF Multi V technology for factories, offices, and large-scale environments.',
  ogTitle: 'Commercial Air Conditioner - LG Business Solutions',
  ogDescription: 'Explore LG commercial air conditioning solutions including Multi Split systems and VRF Multi V technology for factories, offices, and large-scale environments.',
  ogImage: `${baseUrl}/images/business/Air_Conditionner/Introduction_AC_BANNER.png`,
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

section[id] {
  scroll-margin-top: 100px;
}
</style>
