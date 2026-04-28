<template>
  <main class="business-page bg-[#F5F1E8]">
    <!-- Hero Section -->
    <section class="relative bg-white py-12 md:py-16 lg:py-20">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <!-- Left Content -->
          <div class="space-y-6">
            <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
              Enhance Your Business with LG<br>
              <span class="text-primary">IP TV</span>
            </h1>
            <p class="text-gray-600 text-base md:text-lg leading-relaxed">
              Explore LG's IP TV solutions with NanoCell Smart TV. Elevate interactive guest experience with LG hospitality TV displays designed for comfort, convenience, and engagement.
            </p>
            <div class="flex flex-wrap gap-4">
              <NuxtLink
                to="/contact"
                class="inline-flex items-center px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors"
              >
                Get Started
                <Icon name="ion:arrow-forward" class="ml-2 w-5 h-5" />
              </NuxtLink>
              <a
                href="https://wa.me/23058781234"
                target="_blank"
                class="inline-flex items-center px-6 py-3 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors"
              >
                <Icon name="ion:logo-whatsapp" class="mr-2 w-5 h-5" />
                Contact Us
              </a>
            </div>
          </div>
          <!-- Right Image -->
          <div class="relative aspect-[4/3] overflow-hidden">
            <NuxtImg
              src="/images/business/IPTV/HERO.avif"
              alt="LG IP TV Solutions"
              class="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Why LG IP TV -->
    <section class="py-12 md:py-16 lg:py-20">
      <div class="container px-4 mx-auto">
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-12">
          Why LG IP TV
        </h2>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          <div class="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow text-center">
            <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <NuxtImg
                src="/images/business/IPTV/icon procentric/contentManagement.png"
                alt="Content Management"
                class="w-9 h-9 object-contain"
                loading="lazy"
              />
            </div>
            <h3 class="text-base font-bold text-gray-900 mb-2">Content Management</h3>
            <p class="text-sm text-gray-600">Centralised control for all your hotel content and channels</p>
          </div>
          <div class="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow text-center">
            <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <NuxtImg
                src="/images/business/IPTV/icon procentric/Efficient-Group-and-Remote-Management.png"
                alt="Efficient Group & Remote Management"
                class="w-9 h-9 object-contain"
                loading="lazy"
              />
            </div>
            <h3 class="text-base font-bold text-gray-900 mb-2">Efficient Group & Remote Management</h3>
            <p class="text-sm text-gray-600">Manage all in-room displays from one place, remotely</p>
          </div>
          <div class="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow text-center">
            <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <NuxtImg
                src="/images/business/IPTV/icon procentric/Enhanced-User-Experience.png"
                alt="Enhanced User Experience"
                class="w-9 h-9 object-contain"
                loading="lazy"
              />
            </div>
            <h3 class="text-base font-bold text-gray-900 mb-2">Enhanced User Experience</h3>
            <p class="text-sm text-gray-600">Deliver intuitive, personalised entertainment to every guest</p>
          </div>
          <div class="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow text-center">
            <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <NuxtImg
                src="/images/business/IPTV/icon procentric/Personal-Entertainment-Hub.png"
                alt="Personal Entertainment Hub"
                class="w-9 h-9 object-contain"
                loading="lazy"
              />
            </div>
            <h3 class="text-base font-bold text-gray-900 mb-2">Personal Entertainment Hub</h3>
            <p class="text-sm text-gray-600">Supports Netflix, Amazon Prime, Chromecast, Air Play and more</p>
          </div>
        </div>
      </div>
    </section>

    <!-- NanoCell Smart TV with Pro:Centric Solutions -->
    <section id="nanocell" class="py-12 md:py-16 lg:py-20 bg-white">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div class="aspect-[4/3] overflow-hidden">
            <NuxtImg
              src="/images/business/IPTV/NanoCell.avif"
              alt="NanoCell Smart TV with Pro:Centric Solutions"
              class="w-full h-full object-cover rounded-r-[80px]"
              loading="lazy"
            />
          </div>
          <div class="space-y-4">
            <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
              NanoCell Smart TV with<br>Pro:Centric Solutions
            </h2>
            <p class="text-gray-600 leading-relaxed">
              Premium hospitality displays crafted for hotels, delivering vibrant 4K NanoCell visuals alongside advanced, customizable guest management software. Supports Netflix, Amazon Prime, Chromecast, AirPlay, and features conformal coating.
            </p>
            <ul class="space-y-2">
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">Customisable hotel welcome screen & interactive menu</span>
              </li>
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">Supports major streaming apps out of the box</span>
              </li>
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">NanoCell technology for vivid, accurate colours</span>
              </li>
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">Remote device management for all rooms</span>
              </li>
            </ul>
            <!-- Size Options -->
            <div class="pt-2">
              <p class="text-sm font-semibold text-gray-700 mb-3">Available Sizes</p>
              <div class="flex flex-wrap gap-2">
                <span v-for="size in nanoCellSizes" :key="size"
                  class="px-3 py-1.5 bg-[#F5F1E8] border border-gray-200 text-gray-700 text-sm font-semibold rounded-lg">
                  {{ size }}
                </span>
              </div>
            </div>
            <NuxtLink
              to="/contact"
              class="inline-flex items-center px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors"
            >
              Enquire Now
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Pro:Centric Server -->
    <section id="procentric-server" class="py-12 md:py-16 lg:py-20">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div class="space-y-4">
            <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
              Pro:Centric<sup class="text-xl">®</sup> Server
            </h2>
            <p class="text-gray-600 leading-relaxed">
              For the Pro:Centric Server, we offer an in-house specialized team for hotels that handles content management setup and also provides on-call support whenever needed.
            </p>
            <ul class="space-y-2">
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">Centralised content & channel management</span>
              </li>
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">On-premise or hybrid deployment options</span>
              </li>
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">Supports thousands of rooms from a single server</span>
              </li>
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">Local expert installation & ongoing support</span>
              </li>
            </ul>
            <NuxtLink
              to="/contact"
              class="inline-flex items-center px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors"
            >
              Learn More
            </NuxtLink>
          </div>
          <div class="aspect-[4/3] overflow-hidden">
            <NuxtImg
              src="/images/business/IPTV/PCD_SERVER.avif"
              alt="Pro:Centric Server"
              class="w-full h-full object-cover rounded-l-[80px]"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Pro:Centric SMART Set Top Box -->
    <section id="set-top-box" class="py-12 md:py-16 lg:py-20 bg-white">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div class="order-2 lg:order-1 aspect-[4/3] overflow-hidden">
            <NuxtImg
              src="/images/business/IPTV/WebOS-Box.jpg"
              alt="Pro:Centric SMART Set Top Box"
              class="w-full h-full object-cover rounded-r-[80px]"
              loading="lazy"
            />
          </div>
          <div class="order-1 lg:order-2 space-y-4">
            <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
              Pro:Centric<br>SMART Set Top Box
            </h2>
            <p class="text-gray-600 leading-relaxed">
              A specialized hardware solution designed for the hospitality industry to deliver interactive guest services and premium content to televisions that do not have built-in Pro:Centric capabilities.
            </p>
            <ul class="space-y-2">
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">Upgrades existing TVs with Pro:Centric features</span>
              </li>
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">Compact form factor, easy to install in any room</span>
              </li>
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">Full interactive guest service portal</span>
              </li>
              <li class="flex items-start gap-2">
                <Icon name="ion:checkmark-circle" class="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span class="text-gray-600">Seamlessly managed via Pro:Centric Server</span>
              </li>
            </ul>
            <NuxtLink
              to="/contact"
              class="inline-flex items-center px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors"
            >
              Learn More
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Disclaimer -->
    <div class="container px-4 mx-auto py-4">
      <p class="text-xs text-gray-400 text-center italic">*All images on this page are for illustrative purposes only</p>
    </div>

    <!-- Contact Section with WhatsApp -->
    <section class="py-12 md:py-16 lg:py-20 bg-gradient-to-br from-green-600 to-green-700">
      <div class="container px-4 mx-auto text-center">
        <Icon name="ion:logo-whatsapp" class="w-16 h-16 text-white mx-auto mb-6" />
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4">
          Connect with Dragon Electronics Business Team
        </h2>
        <p class="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
          If you'd like to know more about our IP TV solutions, our team is always happy to assist you.
        </p>
        <a
          href="https://wa.me/23058781234"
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

const nanoCellSizes = ['43"', '50"', '55"', '65"', '75"'];

useSeoMeta({
  title: 'IP TV Displays - LG Hospitality Solutions',
  description: 'Explore LG IP TV solutions for hospitality. NanoCell Smart TVs with Pro:Centric, Pro:Centric Server and SMART Set Top Box — tailored for hotels and guest entertainment.',
  ogTitle: 'IP TV Displays - LG Hospitality Solutions',
  ogDescription: 'Explore LG IP TV solutions for hospitality. NanoCell Smart TVs with Pro:Centric, Pro:Centric Server and SMART Set Top Box — tailored for hotels and guest entertainment.',
  ogImage: `${baseUrl}/images/business/IPTV/HERO.avif`,
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/iptv-displays` }],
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
