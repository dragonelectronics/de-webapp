<template>
  <main class="business-page bg-[#F5F1E8]">
    <!-- Hero Section -->
    <section class="relative bg-white py-12 md:py-16 lg:py-20">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <!-- Left Content -->
          <div class="space-y-6">
            <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
              <span class="text-primary">Digital Signage</span>
            </h1>
            <p class="text-gray-600 text-base md:text-lg leading-relaxed">
              LG allows you to take advantage of Digital Signage to increase the power and reach of your brand. Move your business to the next level.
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
                href="https://wa.me/23055193941" 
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
              src="/images/business/DigitalSignage/hero.jpg" 
              alt="LG Digital Signage Solutions"
              class="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Why LG Digital Signage -->
    <section class="py-12 md:py-16 lg:py-20">
      <div class="container px-4 mx-auto">
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-12">
          Why LG Digital Signage
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          <!-- Feature 1 -->
          <div class="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow text-center">
            <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon name="ion:desktop-outline" class="w-8 h-8 text-primary" />
            </div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">Professional Display Quality</h3>
            <p class="text-sm text-gray-600">Crystal-clear 4K resolution and vibrant colors that captivate your audience</p>
          </div>
          <!-- Feature 2 -->
          <div class="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow text-center">
            <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon name="ion:time-outline" class="w-8 h-8 text-primary" />
            </div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">Built for 24/7 Use</h3>
            <p class="text-sm text-gray-600">Commercial-grade displays designed for continuous operation</p>
          </div>
          <!-- Feature 3 -->
          <div class="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow text-center">
            <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon name="ion:link-outline" class="w-8 h-8 text-primary" />
            </div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">Easy Integration & Connectivity</h3>
            <p class="text-sm text-gray-600">Multiple connectivity options and seamless integration with your systems</p>
          </div>
          <!-- Feature 4 -->
          <div class="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow text-center">
            <div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon name="ion:shield-checkmark-outline" class="w-8 h-8 text-primary" />
            </div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">Trusted Brand & Support</h3>
            <p class="text-sm text-gray-600">Industry-leading LG reliability backed by expert local support</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Our Digital Signage -->
    <section class="py-12 md:py-16 lg:py-20 bg-white">
      <div class="container px-4 mx-auto">
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-4">
          Our Digital Signage
        </h2>
        <p class="text-center text-gray-600 mb-12 max-w-3xl mx-auto">
          Explore our comprehensive range of digital signage solutions tailored for every business need
        </p>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          <a href="#standard" class="group bg-[#F5F1E8] rounded-xl overflow-hidden hover:shadow-lg transition-all">
            <div class="aspect-[4/3] relative">
              <NuxtImg 
                src="/images/business/DigitalSignage/standard.jpg" 
                alt="Standard Signage"
                class="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div class="p-4 text-center">
              <h3 class="font-bold text-gray-900 group-hover:text-primary transition-colors">Standard Signage</h3>
            </div>
          </a>
          <a href="#window" class="group bg-[#F5F1E8] rounded-xl overflow-hidden hover:shadow-lg transition-all">
            <div class="aspect-[4/3] relative">
              <NuxtImg 
                src="/images/business/DigitalSignage/window-facing.jpg" 
                alt="Window Facing"
                class="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div class="p-4 text-center">
              <h3 class="font-bold text-gray-900 group-hover:text-primary transition-colors">Window Facing</h3>
            </div>
          </a>
          <a href="#indoor" class="group bg-[#F5F1E8] rounded-xl overflow-hidden hover:shadow-lg transition-all">
            <div class="aspect-[4/3] relative">
              <NuxtImg 
                src="/images/business/DigitalSignage/indoor-led.jpg" 
                alt="Indoor LED"
                class="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div class="p-4 text-center">
              <h3 class="font-bold text-gray-900 group-hover:text-primary transition-colors">Indoor LED</h3>
            </div>
          </a>
          <a href="#outdoor" class="group bg-[#F5F1E8] rounded-xl overflow-hidden hover:shadow-lg transition-all">
            <div class="aspect-[4/3] relative">
              <NuxtImg 
                src="/images/business/DigitalSignage/outdoor-led.jpg" 
                alt="Outdoor LED"
                class="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div class="p-4 text-center">
              <h3 class="font-bold text-gray-900 group-hover:text-primary transition-colors">Outdoor LED</h3>
            </div>
          </a>
          <a href="#videowall" class="group bg-[#F5F1E8] rounded-xl overflow-hidden hover:shadow-lg transition-all">
            <div class="aspect-[4/3] relative">
              <NuxtImg 
                src="/images/business/DigitalSignage/_video-wall.jpg" 
                alt="Video Wall"
                class="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div class="p-4 text-center">
              <h3 class="font-bold text-gray-900 group-hover:text-primary transition-colors">Video Wall</h3>
            </div>
          </a>
          <a href="#webos" class="group bg-[#F5F1E8] rounded-xl overflow-hidden hover:shadow-lg transition-all">
            <div class="aspect-[4/3] relative">
              <NuxtImg 
                src="/images/business/DigitalSignage/webos-box.jpg" 
                alt="webOS Box"
                class="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div class="p-4 text-center">
              <h3 class="font-bold text-gray-900 group-hover:text-primary transition-colors">webOS Box</h3>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- Standard Signage Section -->
    <section id="standard" class="py-12 md:py-16 lg:py-20">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div class="order-2 lg:order-1 aspect-[4/3] overflow-hidden">
            <NuxtImg 
              src="/images/business/DigitalSignage/standard.jpg" 
              alt="Standard Signage Display"
              class="w-full h-full object-cover rounded-r-[80px]"
              loading="lazy"
            />
          </div>
          <div class="order-1 lg:order-2 space-y-4">
            <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
              Standard Signage
            </h2>
            <p class="text-gray-600 leading-relaxed">
              LG's Standard series digital signage displays are optimized for different markets to meet diverse customer needs with cutting-edge display panels and reliable commercial-grade features [thanks to surface haze treatment and conformal partial coating on power board].
            </p>
            <p class="text-gray-600 leading-relaxed">
              LG's Standard series digital signage offers a range of models with UHD 4K resolution, screen sizes from 43 to 110 inches, and brightness levels up to 500 nits.
            </p>
            <div class="space-y-3 pt-2">
              <p class="text-sm font-semibold text-gray-700">Download Datasheet by Size:</p>
              <div class="flex flex-wrap gap-3">
                <a
                  href="/B2Bdatasheets/Signage/Standard_Signage/43-65UH5Q Datasheet.pdf"
                  download
                  class="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors text-sm"
                >
                  <Icon name="ion:download-outline" class="w-4 h-4" />
                  43" – 65"
                </a>
                <a
                  href="/B2Bdatasheets/Signage/Standard_Signage/75-86UH5Q Datasheet.pdf"
                  download
                  class="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors text-sm"
                >
                  <Icon name="ion:download-outline" class="w-4 h-4" />
                  75" – 86"
                </a>
                <a
                  href="/B2Bdatasheets/Signage/Standard_Signage/98-110UH5Q Datasheet.pdf"
                  download
                  class="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors text-sm"
                >
                  <Icon name="ion:download-outline" class="w-4 h-4" />
                  98" – 110"
                </a>
                <a
                  href="/B2Bdatasheets/Signage/Standard_Signage/110UM5K Datasheet.pdf"
                  download
                  class="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors text-sm"
                >
                  <Icon name="ion:download-outline" class="w-4 h-4" />
                  110" UM5K
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Window Facing Signage Section -->
    <section id="window" class="py-12 md:py-16 lg:py-20 bg-white">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div class="space-y-4">
            <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
              Window Facing Signage
            </h2>
            <p class="text-gray-600 leading-relaxed font-semibold">
              Attract Passing Customers with a Bright Display Presented Through a Window.
            </p>
            <p class="text-gray-600 leading-relaxed">
              LG offers advanced technical solutions for cost-effective operations. The window facing display can maintain an astonishing brightness of 4,000 nits, yet has lower power consumption compared to RGB panels at the same brightness level.
            </p>
            <div class="space-y-3 pt-2">
              <p class="text-sm font-semibold text-gray-700">Download Datasheet by Size:</p>
              <div class="flex flex-wrap gap-3">
                <a
                  href="/B2Bdatasheets/Signage/Window_Facing/49-55XS4P Datasheet.pdf"
                  download
                  class="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors text-sm"
                >
                  <Icon name="ion:download-outline" class="w-4 h-4" />
                  49" – 55"
                </a>
                <a
                  href="/B2Bdatasheets/Signage/Window_Facing/75XS4P Datasheet.pdf"
                  download
                  class="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors text-sm"
                >
                  <Icon name="ion:download-outline" class="w-4 h-4" />
                  75"
                </a>
              </div>
            </div>
          </div>
          <div class="aspect-[4/3] overflow-hidden">
            <NuxtImg 
              src="/images/business/DigitalSignage/window-facing.jpg" 
              alt="Window Facing Signage Display"
              class="w-full h-full object-cover rounded-l-[80px]"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Indoor LED Signage Section -->
    <section id="indoor" class="py-12 md:py-16 lg:py-20">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div class="order-2 lg:order-1 aspect-[4/3] overflow-hidden">
            <NuxtImg 
              src="/images/business/DigitalSignage/indoor-led.jpg" 
              alt="Indoor LED Signage Display"
              class="w-full h-full object-cover rounded-r-[80px]"
              loading="lazy"
            />
          </div>
          <div class="order-1 lg:order-2 space-y-4">
            <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
              Indoor LED Signage
            </h2>
            <p class="text-gray-600 leading-relaxed">
              Discover LG's Indoor LED screen and display solutions, featuring super fine-pitch and standard pitch LED signage displays for diverse commercial indoor applications.
            </p>
            <a
              href="/B2Bdatasheets/Signage/Indoor_Led/LSCC_Datasheet(low)_LG Ultra Slim LED Signage_241108.pdf"
              download
              class="inline-flex items-center gap-2 px-6 py-3 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors"
            >
              <Icon name="ion:download-outline" class="w-5 h-5" />
              Download Datasheet
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Outdoor LED Signage Section -->
    <section id="outdoor" class="py-12 md:py-16 lg:py-20 bg-white">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div class="space-y-4">
            <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
              Outdoor LED Signage
            </h2>
            <p class="text-gray-600 leading-relaxed">
              Discover LG's outdoor LED screen and display solutions, delivering superior brightness and durability for impactful outdoor advertising and public LED displays including stadiums.
            </p>
            <div class="space-y-3 pt-2">
              <p class="text-sm font-semibold text-gray-700">Download Datasheet by Series:</p>
              <div class="flex flex-wrap gap-3">
                <a
                  href="/B2Bdatasheets/Signage/Outdoor_Led/GSCA Series_Datasheet_LG Versatile LED Signage_200428.pdf"
                  download
                  class="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors text-sm"
                >
                  <Icon name="ion:download-outline" class="w-4 h-4" />
                  Versatile LED
                </a>
                <a
                  href="/B2Bdatasheets/Signage/Outdoor_Led/GSCD Series_Datasheet(web)_LG Ultra Light LED Signage_2012.pdf"
                  download
                  class="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors text-sm"
                >
                  <Icon name="ion:download-outline" class="w-4 h-4" />
                  Ultra Light LED
                </a>
              </div>
            </div>
          </div>
          <div class="aspect-[4/3] overflow-hidden">
            <NuxtImg 
              src="/images/business/DigitalSignage/outdoor-led.jpg" 
              alt="Outdoor LED Signage Display"
              class="w-full h-full object-cover rounded-l-[80px]"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Video Wall Signage Section -->
    <section id="videowall" class="py-12 md:py-16 lg:py-20">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div class="order-2 lg:order-1 aspect-[4/3] overflow-hidden">
            <NuxtImg 
              src="/images/business/DigitalSignage/_video-wall.jpg" 
              alt="Video Wall Signage Display"
              class="w-full h-full object-cover rounded-r-[80px]"
              loading="lazy"
            />
          </div>
          <div class="order-1 lg:order-2 space-y-4">
            <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
              Video Wall Signage
            </h2>
            <p class="text-gray-600 leading-relaxed">
              LG's Video Wall offers synchronized content and video playback customized for your space, with narrow bezels for a seamless viewing experience.
            </p>
            <a
              href="/B2Bdatasheets/Signage/Video_Wall/VL5PJ_Datasheet(low)_LG Video Wall_211203[20211220_140913].pdf"
              download
              class="inline-flex items-center gap-2 px-6 py-3 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors"
            >
              <Icon name="ion:download-outline" class="w-5 h-5" />
              Download Datasheet
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- webOS Box Section -->
    <section id="webos" class="py-12 md:py-16 lg:py-20 bg-white">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div class="space-y-4">
            <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
              webOS Box
            </h2>
            <p class="text-gray-600 leading-relaxed">
              The WP601 may be applied towards any type of LG digital signages. The webOS box provides user-friendly functions with dedicated menus essential for business use. This way, users are able to easily manage and distribute content or develop web-based applications for multiple signages simultaneously. Moreover, the WP601 has expanded its versatile ability to control displays.
            </p>
            <a
              href="/B2Bdatasheets/Signage/Web_OS/WP601_Datasheet(low)_LG webOS Box_250910.pdf"
              download
              class="inline-flex items-center gap-2 px-6 py-3 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors"
            >
              <Icon name="ion:download-outline" class="w-5 h-5" />
              Download Datasheet
            </a>
          </div>
          <div class="aspect-[4/3] overflow-hidden">
            <NuxtImg 
              src="/images/business/DigitalSignage/webos-box.jpg" 
              alt="webOS Box"
              class="w-full h-full object-cover rounded-l-[80px]"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- SuperSign CMS Section -->
    <section class="py-12 md:py-16 lg:py-20">
      <div class="container px-4 mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div class="order-2 lg:order-1 aspect-[4/3] overflow-hidden">
            <NuxtImg 
              src="/images/business/DigitalSignage/supersign-cms.jpg" 
              alt="SuperSign CMS"
              class="w-full h-full object-cover rounded-r-[80px]"
              loading="lazy"
            />
          </div>
          <div class="order-1 lg:order-2 space-y-4">
            <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900">
              SuperSign CMS
            </h2>
            <p class="text-gray-600 leading-relaxed">
              LG SuperSign CMS is an all-in-one solution for content management that simplifies the process with its comprehensive range of features. With LG SuperSign CMS, users can create, edit, and schedule content with ease, and distribute it across a variety of LG devices. In addition, LG SuperSign CMS can monitor and control devices on which it is installed, allowing for centralized management and troubleshooting.
            </p>
            <div class="flex flex-wrap gap-3 pt-2">
              <a
                href="/B2Bdatasheets/Signage/SuperSign_CMS/LG SuperSign CMS_Brochure(low)_230823.pdf"
                download
                class="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors text-sm"
              >
                <Icon name="ion:download-outline" class="w-4 h-4" />
                SuperSign CMS
              </a>
              <a
                href="/B2Bdatasheets/Signage/SuperSign_CMS/lg-supersign-cloud-25r6-brochure-low-251218.pdf"
                download
                class="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-semibold rounded-lg hover:bg-primary hover:text-white transition-colors text-sm"
              >
                <Icon name="ion:download-outline" class="w-4 h-4" />
                SuperSign Cloud
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Contact Section with WhatsApp -->
    <section class="py-12 md:py-16 lg:py-20 bg-gradient-to-br from-green-600 to-green-700">
      <div class="container px-4 mx-auto text-center">
        <Icon name="ion:logo-whatsapp" class="w-16 h-16 text-white mx-auto mb-6" />
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4">
          Connect with Dragon Electronics Business Team
        </h2>
        <p class="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
          Get expert consultation on the perfect digital signage solution for your business. Our team is ready to help you create impactful visual experiences.
        </p>
        <a 
          href="https://wa.me/23055193941" 
          target="_blank"
          class="inline-flex items-center px-8 py-4 bg-white text-green-700 font-bold rounded-full hover:bg-green-50 transition-colors text-lg"
        >
          <Icon name="ion:logo-whatsapp" class="mr-3 w-6 h-6" />
          Chat with Us on WhatsApp
        </a>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
const { baseUrl } = useAppConfig();

useSeoMeta({
  title: 'Digital Signage Displays - LG Business Solutions',
  description: 'Transform your business with LG Digital Signage solutions. From standard displays to outdoor LED, video walls, and comprehensive content management systems.',
  ogTitle: 'Digital Signage Displays - LG Business Solutions',
  ogDescription: 'Transform your business with LG Digital Signage solutions. From standard displays to outdoor LED, video walls, and comprehensive content management systems.',
  ogImage: `${baseUrl}/images/business/DigitalSignage/hero.jpg`,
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

/* Smooth scrolling for anchor links */
html {
  scroll-behavior: smooth;
}

/* Add smooth scroll offset for fixed header */
section[id] {
  scroll-margin-top: 100px;
}
</style>
