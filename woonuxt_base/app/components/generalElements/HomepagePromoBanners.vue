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

<!-- Left-aligned care & maintenance CTA -->
<div class="w-full min-[768px]:w-1/2 relative overflow-hidden rounded-[1rem] md:rounded-[3rem] border-2 border-black">
  <NuxtLink
    to="/tv/lg-qned-miniled-4k-smart-tv-55-55qned72b6t"
    aria-label="LG TV QNED AI MiniLED 55” 55QNED72B6T"
    class="relative block hover:opacity-90 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
  >
    <img
      src="/images/hero/oct-pick/55QNED72B6T_OCT_PICK.webp"
      alt="Care and maintenance tips for your appliances"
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

      <!-- Right: care & maintenance CTA -->
      <div class="w-full min-[768px]:w-1/2 relative overflow-hidden rounded-[1rem] md:rounded-[3rem] border-2 border-black">
        <NuxtLink
          to="/tv/lg-qned-miniled-4k-smart-tv-65-65qned72b6t"
          aria-label="LG TV QNED AI MiniLED 65” 65QNED72B6T"
          class="relative block hover:opacity-90 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <img
            src="/images/hero/oct-pick/65QNED72B6T_OCT_PICK.webp"
            alt="LG TV QNED AI MiniLED 65” 65QNED72B6T"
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
