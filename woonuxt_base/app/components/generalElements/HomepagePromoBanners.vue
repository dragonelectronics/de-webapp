<template>
  <section class="container mx-auto px-4 mb-10">
    <div class="flex flex-col min-[768px]:flex-row gap-6">
      <!-- Left: video banner — plays inline on click -->
      <!-- <div class="w-full min-[768px]:w-1/2 relative overflow-hidden rounded-[1rem] md:rounded-[3rem]">
        <img
          src="/images/banners/AI_DD_bottom_left.webp"
          alt="Watch Dragon Electronics video"
          loading="lazy"
          decoding="async"
          class="w-full h-auto block"
          :class="{ invisible: isPlaying }"
        >
        <button
          v-if="!isPlaying"
          type="button"
          aria-label="Watch video"
          class="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          @click="isPlaying = true"
        >
          <span
            class="absolute bottom-4 left-1/2 -translate-x-1/2 sm:bottom-6 px-4 py-2 sm:px-6 sm:py-3 bg-accent text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200 inline-flex items-center gap-2"
          >
            <Icon name="ion:play" size="16" />
            Watch video
          </span>
        </button>
        <div
          v-else
          class="absolute inset-0 z-10 bg-black"
        >
          <iframe
            :src="videoEmbedSrc"
            title="Dragon Electronics video"
            class="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            referrerpolicy="strict-origin-when-cross-origin"
          />
          <button
            type="button"
            aria-label="Close video"
            class="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            @click="isPlaying = false"
          >
            <Icon name="ion:close" size="20" />
          </button>
        </div>
      </div> -->

<!-- Left: Ariston built-in oven AO 235H X -->
<div class="w-full min-[768px]:w-1/2 relative overflow-hidden rounded-[1rem] md:rounded-[3rem] border-2 border-black">
  <NuxtLink
    to="/microwave/lg-microwave-oven-neochef-solo-56l-ms5696hit"
    aria-label="LG Microwave Oven Neochef Solo 56L MS5696HIT"
    class="relative block hover:opacity-90 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
  >
    <img
      src="/images/hero/after-bfp/mwo-afbf-1v3.webp"
      alt="LG Microwave Oven Neochef Solo 56L MS5696HIT"
      loading="lazy"
      decoding="async"
      class="w-full h-auto block"
    >
<!-- 
    <span
      class="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 px-4 py-2 sm:px-6 sm:py-3 bg-accent text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200"
    >
      Extend your products' life
    </span> -->
  </NuxtLink>
</div>

      <!-- Right: Ariston built-in oven AO 435H B -->
      <div class="w-full min-[768px]:w-1/2 relative overflow-hidden rounded-[1rem] md:rounded-[3rem] border-2 border-black">
        <NuxtLink
          to="/kitchen-hood/turboair-90cm-box-hood-2-scarlettxa90"
          aria-label="Turboair Kitchen Hood Box 90cm SCARLETT XA 90"
          class="relative block hover:opacity-90 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <img
            src="/images/hero/after-bfp/Scarlette-afbf-1.webp"
            alt="Turboair Kitchen Hood Box 90cm SCARLETT XA 90"
            loading="lazy"
            decoding="async"
            class="w-full h-auto block"
          >
          <!-- <span
            class="absolute bottom-4 left-1/2 -translate-x-1/2 sm:bottom-6 px-4 py-2 sm:px-6 sm:py-3 bg-accent text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200"
          >
            Extend your products' life
          </span> -->
        </NuxtLink>
      </div>
    </div>
  </section>

    <section class="container mx-auto px-4 mb-10">
    <div class="flex flex-col min-[768px]:flex-row gap-6">
      <!-- Left: video banner — plays inline on click -->
      <!-- <div class="w-full min-[768px]:w-1/2 relative overflow-hidden rounded-[1rem] md:rounded-[3rem]">
        <img
          src="/images/banners/AI_DD_bottom_left.webp"
          alt="Watch Dragon Electronics video"
          loading="lazy"
          decoding="async"
          class="w-full h-auto block"
          :class="{ invisible: isPlaying }"
        >
        <button
          v-if="!isPlaying"
          type="button"
          aria-label="Watch video"
          class="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          @click="isPlaying = true"
        >
          <span
            class="absolute bottom-4 left-1/2 -translate-x-1/2 sm:bottom-6 px-4 py-2 sm:px-6 sm:py-3 bg-accent text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200 inline-flex items-center gap-2"
          >
            <Icon name="ion:play" size="16" />
            Watch video
          </span>
        </button>
        <div
          v-else
          class="absolute inset-0 z-10 bg-black"
        >
          <iframe
            :src="videoEmbedSrc"
            title="Dragon Electronics video"
            class="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            referrerpolicy="strict-origin-when-cross-origin"
          />
          <button
            type="button"
            aria-label="Close video"
            class="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            @click="isPlaying = false"
          >
            <Icon name="ion:close" size="20" />
          </button>
        </div>
      </div> -->

<!-- Left: Ariston built-in oven AO 235H X -->
<div class="w-full min-[768px]:w-1/2 relative overflow-hidden rounded-[1rem] md:rounded-[3rem] border-2 border-black">
  <NuxtLink
    to="/vacuum-cleaner?filter=category[cordless]"
    aria-label="LG Vacuum Cleaner Kompressor CordZero Handstick 590W"
    class="relative block hover:opacity-90 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
  >
    <img
      src="/images/hero/after-bfp/vc-afbf-1.webp"
      alt="LG Vacuum Cleaner Kompressor CordZero Handstick 590W"
      loading="lazy"
      decoding="async"
      class="w-full h-auto block"
    >
<!-- 
    <span
      class="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 px-4 py-2 sm:px-6 sm:py-3 bg-accent text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200"
    >
      Extend your products' life
    </span> -->
  </NuxtLink>
</div>

      <!-- Right: Ariston built-in oven AO 435H B -->
      <div class="w-full min-[768px]:w-1/2 relative overflow-hidden rounded-[1rem] md:rounded-[3rem] border-2 border-black">
        <NuxtLink
          to="/vacuum-cleaner?filter=category[cordless]"
          aria-label="LG Vacuum Cleaner Kompressor CordZero Handstick 590W"
          class="relative block hover:opacity-90 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <img
            src="/images/hero/after-bfp/vc-afbf-2.webp"
            alt="LG Vacuum Cleaner Kompressor CordZero Handstick 590W"
            loading="lazy"
            decoding="async"
            class="w-full h-auto block"
          >
          <!-- <span
            class="absolute bottom-4 left-1/2 -translate-x-1/2 sm:bottom-6 px-4 py-2 sm:px-6 sm:py-3 bg-accent text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200"
          >
            Extend your products' life
          </span> -->
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const isPlaying = ref(false)
const videoEmbedSrc = 'https://www.youtube.com/embed/kHJ42IQySjM?autoplay=1'
</script>
