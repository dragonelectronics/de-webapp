<script setup lang="ts">
const { baseUrl } = useAppConfig();

useSeoMeta({
  title: 'Appliance Care Guides',
  description: 'Expert care guides and maintenance tips for your home appliances. Keep your air conditioners, refrigerators, washers and more performing at their best.',
  ogTitle: 'Appliance Care Guides',
  ogDescription: 'Expert care guides and maintenance tips for your home appliances. Keep your air conditioners, refrigerators, washers and more performing at their best.',
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/care-guide` }],
});

// Service highlights under hero
const serviceHighlights = [
  {
    icon: 'direct-service',
    title: 'Direct Service',
    subtitle: 'No Intermediate',
    description: 'Deal directly with our expert technicians'
  },
  {
    icon: 'spare-parts',
    title: '99%*',
    subtitle: 'Spare Parts in Stock',
    description: '*T&C\'s Apply',
    highlight: true
  },
  {
    icon: 'fast-repair',
    title: 'Fast Repair Time',
    subtitle: 'Quick turnaround',
    description: 'Efficient service when you need it'
  }
]

// Video categories (matches original site)
const categories = [
  { id: 'all', label: 'All Videos' },
  { id: 'AC', label: 'Air Conditioner' },
  { id: 'Dishwasher', label: 'Dishwasher' },
  { id: 'Refrigerator', label: 'Refrigerator' },
  { id: 'VacuumCleaner', label: 'Vacuum Cleaner' },
  { id: 'Washer', label: 'Washer' },
  { id: 'Dryer', label: 'Dryer' },
  { id: 'Hob', label: 'Built in Hob' },
  { id: 'MWO', label: 'Microwave' },
  { id: 'TV', label: 'TV' }
]

// Video data from dragonelectronics.mu
const videos = [
  { id: 'cPzgNHSq4lQ', title: 'How to Clean Your TV Screen & Remote Control Safely', category: 'TV', youtubeId: 'cPzgNHSq4lQ' },
  { id: '4ue2U7hek6c', title: 'Tips for Your LG Top Loader Washer', category: 'Washer', youtubeId: '4ue2U7hek6c' },
  { id: 'E1VUaYj6ADY', title: 'Microwave - Tips for Long-Term Performance', category: 'MWO', youtubeId: 'E1VUaYj6ADY' },
  { id: 'HgG9L1A-4Ik', title: 'Built-in Hob - Long-Term Care & Easy Maintenance Tips', category: 'Hob', youtubeId: 'HgG9L1A-4Ik' },
  { id: 'eH10u7ow_k8', title: 'LG CordZero™ Kompressor™ Vacuum Cleaner - How to Clean the Filters', category: 'VacuumCleaner', youtubeId: 'eH10u7ow_k8' },
  { id: 'aVahWBiX0vU', title: 'Tips For Your LG Dryer', category: 'Dryer', youtubeId: 'aVahWBiX0vU' },
  { id: 'tGxe93o4juc', title: 'LG Washing Machine Part 1/2 - How to Clean the Inlet Filter', category: 'Washer', youtubeId: 'tGxe93o4juc' },
  { id: '5-fQzTah-tc', title: 'LG Washing Machine Part 2/2 - How to Do a Tub Clean', category: 'Washer', youtubeId: '5-fQzTah-tc' },
  { id: 'ZjisUD3EqrE', title: 'Customer Review on LG Dishwasher', category: 'Dishwasher', youtubeId: 'ZjisUD3EqrE' },
  { id: 'xykIHOtReZE', title: 'LG Dishwasher', category: 'Dishwasher', youtubeId: 'xykIHOtReZE' },
  { id: 'U1Htrr1V0kc', title: 'LG Air Conditioner', category: 'AC', youtubeId: 'U1Htrr1V0kc' },
  { id: 'Rg_oldO2I4c', title: 'LG Refrigerator: How to Clean the Condenser', category: 'Refrigerator', youtubeId: 'Rg_oldO2I4c' },
  { id: 'z-dqm3RUUdQ', title: 'LG Refrigerator: Type of Noise', category: 'Refrigerator', youtubeId: 'z-dqm3RUUdQ' },
  { id: 'LJfkCV9Pakw', title: 'LG Dishwasher - How to Clean the Filters', category: 'Dishwasher', youtubeId: 'LJfkCV9Pakw' },
  { id: 'o3dRZrmsHBc', title: 'LG Washer - How to Clean the Inlet Filter', category: 'Washer', youtubeId: 'o3dRZrmsHBc' },
  { id: 'Miye8zPWSYc', title: 'LG Washer: How to Clean the Drain Filter', category: 'Washer', youtubeId: 'Miye8zPWSYc' },
  { id: '2m_WudIVBUk', title: 'LG Top Loader Washer: Understanding Error Codes', category: 'Washer', youtubeId: '2m_WudIVBUk' },
  { id: 'SjiM49sTMI0', title: 'LG Front Loader Washer: Troubleshooting An OE Error Code', category: 'Washer', youtubeId: 'SjiM49sTMI0' },
  { id: '0o5YkxZKqdA', title: 'LG Front Loader Washer', category: 'Washer', youtubeId: '0o5YkxZKqdA' }
]

const activeCategory = ref('all')
const playingVideoId = ref<string | null>(null)

const filteredVideos = computed(() => {
  if (activeCategory.value === 'all') return videos
  return videos.filter((v) => v.category === activeCategory.value)
})

const getThumbnailUrl = (youtubeId: string) =>
  `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`

const getEmbedUrl = (youtubeId: string) =>
  `https://www.youtube.com/embed/${youtubeId}?autoplay=1`

const playVideo = (video: { id: string; youtubeId: string }) => {
  playingVideoId.value = video.id
}

const closeVideo = () => {
  playingVideoId.value = null
}

// Scroll tabs on mobile
const tabsRef = ref<HTMLElement | null>(null)
</script>

<template>
  <main class="care-guide-page min-h-screen bg-gray-950">
    <!-- Hero Banner (placeholder) -->
    <section class="relative h-[40vh] min-h-[280px] md:h-[45vh] lg:h-[50vh] overflow-hidden">
      <div
        class="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-primary/20"
        aria-hidden="true"
      />
      <div
        class="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.03\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50"
        aria-hidden="true"
      />
      <div class="container relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
        <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3 drop-shadow-lg">
          Care & Maintenance
        </h1>
        <p class="text-lg md:text-xl text-white/90 max-w-2xl">
          Learn how to care for your products with our expert video guides
        </p>
      </div>
    </section>

    <!-- Service Highlights (icons under hero) -->
    <section class="relative z-20 -mt-12 md:-mt-16 px-4">
      <div class="container">
        <div
          class="bg-white rounded-2xl md:rounded-3xl shadow-xl border border-gray-100 overflow-hidden"
        >
          <div class="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
            <div
              v-for="(item, idx) in serviceHighlights"
              :key="idx"
              class="flex flex-col sm:flex-row items-center gap-4 p-6 md:p-8 hover:bg-gray-50/80 transition-colors"
            >
              <div
                class="flex-shrink-0 w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center"
                :class="item.highlight ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-700'"
              >
                <svg
                  v-if="item.icon === 'direct-service'"
                  class="w-7 h-7 md:w-8 md:h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
                <svg
                  v-else-if="item.icon === 'spare-parts'"
                  class="w-7 h-7 md:w-8 md:h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
                <svg
                  v-else-if="item.icon === 'fast-repair'"
                  class="w-7 h-7 md:w-8 md:h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div class="text-center sm:text-left">
                <p
                  class="font-bold text-gray-900 text-lg md:text-xl"
                  :class="item.highlight ? 'text-primary' : ''"
                >
                  {{ item.title }}
                  <span v-if="item.subtitle" class="block text-base font-semibold text-gray-700">
                    {{ item.subtitle }}
                  </span>
                </p>
                <p v-if="item.description" class="text-xs text-gray-500 mt-0.5">
                  {{ item.description }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Video Section -->
    <section class="py-12 md:py-16 px-4">
      <div class="container">
        <!-- Category Tabs -->
        <div
          ref="tabsRef"
          class="flex gap-2 overflow-x-auto pb-4 scrollbar-hide justify-center -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap"
        >
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            class="flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200"
            :class="
              activeCategory === cat.id
                ? 'bg-primary text-white shadow-lg shadow-primary/30'
                : 'bg-white/10 text-white/90 border border-white/20 hover:bg-white/20 hover:border-white/30'
            "
            @click="activeCategory = cat.id"
          >
            {{ cat.label }}
          </button>
        </div>

        <!-- Video Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mt-8">
          <article
            v-for="video in filteredVideos"
            :key="video.id"
            class="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <!-- Video / Thumbnail -->
            <div class="relative aspect-video bg-gray-900">
              <template v-if="playingVideoId === video.id">
                <div class="absolute inset-0 z-10 flex items-center justify-center bg-black">
                  <iframe
                    :src="getEmbedUrl(video.youtubeId)"
                    class="absolute inset-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                    title="YouTube video"
                  />
                </div>
                <button
                  type="button"
                  class="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                  aria-label="Close video"
                  @click="closeVideo"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </template>
              <template v-else>
                <img
                  :src="getThumbnailUrl(video.youtubeId)"
                  :alt="video.title"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                  @error="(e) => { (e.target as HTMLImageElement).src = 'https://img.youtube.com/vi/' + video.youtubeId + '/hqdefault.jpg' }"
                />
                <div
                  class="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors cursor-pointer"
                  @click="playVideo(video)"
                >
                  <div
                    class="w-16 h-16 md:w-20 md:h-20 rounded-full bg-primary flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                  >
                    <svg
                      class="w-8 h-8 md:w-10 md:h-10 text-white ml-1"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
              </template>
            </div>
            <!-- Title -->
            <div class="p-4 md:p-5">
              <div class="flex gap-2">
                <span class="w-1 flex-shrink-0 bg-primary rounded-full" aria-hidden="true" />
                <h2 class="text-sm md:text-base font-semibold text-gray-900 line-clamp-2">
                  {{ video.title }}
                </h2>
              </div>
            </div>
          </article>
        </div>

        <p v-if="filteredVideos.length === 0" class="text-center text-white/70 py-12">
          No videos in this category yet.
        </p>
      </div>
    </section>

    <!-- CTA -->
    <section class="py-12 md:py-16 px-4 border-t border-white/10">
      <div class="container text-center">
        <h2 class="text-2xl md:text-3xl font-bold text-white mb-4">
          Need hands-on help?
        </h2>
        <p class="text-white/80 mb-6 max-w-xl mx-auto">
          Our service team is ready to assist. Request a service visit for professional care.
        </p>
        <NuxtLink
          to="/service-request"
          class="inline-flex items-center justify-center px-8 py-4 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark transition-colors"
        >
          Request Service
        </NuxtLink>
      </div>
    </section>
  </main>
</template>

<style scoped>
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>
