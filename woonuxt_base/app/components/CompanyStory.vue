<template>
  <div class="company-story">
      <!-- Hero Banner -->
      <section class="relative h-screen w-full overflow-hidden">
        <img 
          src="https://dragonelectronics.mu/assets/img/banner/banner-about_D.png" 
          alt="Dragon Electronics"
          class="w-full h-full object-cover hero-image"
        >
      <div class="absolute inset-0 bg-gradient-to-b from-black/50 to-black/30 flex items-center justify-center">
        <div class="text-center text-white px-4 animate-fade-in">
          <h1 class="text-5xl md:text-7xl font-bold mb-4">60 Years of Excellence</h1>
          <p class="text-xl md:text-2xl max-w-2xl mx-auto">The Dragon Electronics Story</p>
        </div>
      </div>
    </section>

    <!-- Intro Section -->
    <section ref="introSection" class="py-20 px-4 bg-white relative z-30">
      <div class="max-w-5xl mx-auto text-center">
        <h2 class="text-4xl md:text-5xl font-bold mb-8 text-gray-900">Milestones of Dragon Electronics</h2>
        <p class="text-lg md:text-xl text-gray-600 leading-relaxed mb-6">
          For more than six decades, Dragon Electronics has proudly represented world-renowned brands such as LG, Ariston, TurboAir, and Ufesa. Our legacy is built on trust, care, innovation, and an unwavering commitment to delivering high-quality products. We deliver an exceptional customer service to households and businesses across Mauritius.
        </p>
        <p class="text-lg md:text-xl text-gray-600 leading-relaxed mb-6">
          From our humble beginnings in Port Louis to becoming a trusted name nationwide, our journey has been guided by passion, strong partnerships, and a relentless drive to serve our customers better. Throughout the years, Dragon Electronics has remained dedicated to offering a lifetime experience—bringing quality, reliability, and value into every Mauritian home and business we serve.
        </p>
        <p class="text-xl md:text-2xl font-semibold text-primary">
          Our Motto: Our Promise: The Service.
        </p>
      </div>
    </section>

    <!-- Timeline Section -->
    <section ref="timelineSection" class="py-20 px-4 bg-gray-50 relative min-h-screen">
      <!-- Side Progress Bar (All Screens) - Only visible when timeline section is in view -->
      <div 
        v-show="showSidebar"
        ref="sidebarContainer"
        class="fixed left-4 md:left-8 xl:left-20 2xl:left-32 top-1/2 -translate-y-1/2 z-20 transition-opacity duration-1000 h-[60vh] w-16 md:w-20 overflow-hidden"
        :class="showSidebar ? 'opacity-100' : 'opacity-0'"
      >
        <div 
          ref="sidebarContent"
          class="flex flex-col items-center gap-1 pt-8 pb-4 transition-transform duration-500 ease-out"
          :style="{ transform: `translateY(${sidebarOffset}px)` }"
        >
          <div 
            v-for="(year, yearIndex) in uniqueYears" 
            :key="'year-' + year"
            :ref="el => { if (el) yearRefs[yearIndex] = el }"
            class="relative group cursor-pointer"
            @click="scrollToYear(year)"
          >
            <!-- Year Label -->
            <div 
              class="transition-all duration-300 font-bold whitespace-nowrap mb-1"
              :class="[
                currentYear === year 
                  ? 'text-primary scale-110 text-sm md:text-base' 
                  : 'text-gray-400 hover:text-gray-600 text-xs md:text-sm'
              ]"
            >
              {{ year }}
            </div>
            
            <!-- Dot -->
            <div 
              class="transition-all duration-300 rounded-full mx-auto"
              :class="currentYear === year 
                ? 'w-3 h-3 md:w-4 md:h-4 bg-primary ring-2 md:ring-4 ring-primary/20' 
                : 'w-1.5 h-1.5 md:w-2 md:h-2 bg-gray-300 hover:bg-gray-400'"
            ></div>
            
            <!-- Connecting Line -->
            <div 
              v-if="yearIndex < uniqueYears.length - 1"
              class="w-0.5 mx-auto transition-colors duration-300"
              :class="[
                'h-6 md:h-8',
                isYearPassed(year) ? 'bg-primary' : 'bg-gray-300'
              ]"
            ></div>
          </div>
        </div>
      </div>

      <div class="max-w-6xl mx-auto pl-20 md:pl-24 lg:pl-32">
        <!-- Timeline Items -->
        <div class="md:space-y-32 lg:space-y-48">
          <div 
            v-for="(milestone, index) in milestones" 
            :key="milestone.id"
            :ref="el => { if (el) itemRefs[index] = el }"
            class="timeline-item opacity-0 translate-y-8 transition-all duration-700 ease-out min-h-[85vh] md:min-h-[60vh] lg:min-h-[70vh] flex items-center snap-start md:snap-align-none"
            :class="{ 'is-visible': visibleItems.has(index) }"
          >
            <div 
              class="grid md:grid-cols-2 gap-8 md:gap-12 items-center w-full"
              :class="index % 2 === 0 ? '' : 'md:grid-flow-dense'"
            >
              <!-- Content -->
              <div :class="index % 2 === 0 ? '' : 'md:col-start-2'">
                <h3 class="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 md:mb-6 leading-tight">
                  {{ milestone.title }}
                </h3>
                <p v-if="milestone.description" class="text-gray-600 text-base md:text-lg leading-relaxed">
                  {{ milestone.description }}
                </p>
              </div>

              <!-- Image or Video -->
              <div 
                v-if="milestone.image || milestone.video"
                :class="index % 2 === 0 ? '' : 'md:col-start-1'"
                class="relative group"
              >
                <!-- Video -->
                <div 
                  v-if="milestone.video"
                  class="overflow-hidden rounded-2xl shadow-xl transform transition-transform duration-500 group-hover:scale-105"
                >
                  <div class="relative aspect-video">
                    <iframe
                      :src="milestone.video"
                      :title="milestone.title"
                      frameborder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerpolicy="strict-origin-when-cross-origin"
                      allowfullscreen
                      class="absolute inset-0 w-full h-full"
                    ></iframe>
                  </div>
                </div>
                <!-- Image -->
                <div 
                  v-else
                  class="overflow-hidden rounded-2xl shadow-xl transform transition-transform duration-500 group-hover:scale-105"
                >
                  <img 
                    :src="milestone.image" 
                    :alt="milestone.title"
                    loading="lazy"
                    class="w-full h-auto"
                  >
                </div>
                <!-- Decorative element -->
                <div 
                  class="absolute -z-10 w-full h-full bg-primary/10 rounded-2xl transform transition-all duration-500"
                  :class="index % 2 === 0 ? '-right-4 -bottom-4 group-hover:-right-6 group-hover:-bottom-6' : '-left-4 -bottom-4 group-hover:-left-6 group-hover:-bottom-6'"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Closing Section -->
    <section ref="closingSection" class="relative z-[1000] py-20 px-4 bg-primary text-white">
      <div class="max-w-5xl mx-auto text-center">
        <h2 class="text-4xl md:text-5xl font-bold mb-6">A Journey of Trust & Innovation</h2>
        <p class="text-xl md:text-2xl leading-relaxed opacity-90">
          From radios to smart technologies, from a small shop in Port Louis to a nationwide network of LG Brand Shops, Dragon Electronics continues to grow with Mauritius. Each milestone is a reminder of our promise – to innovate, to serve and to always put our customers at the heart of everything we do.
        </p>
        <p class="text-xl md:text-2xl font-semibold mt-6">
          Our Motto: Our Promise The Service
        </p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'

// Complete timeline from company history document
const milestones = ref([
  { id: 1, year: '1964', title: 'A Vision Takes Root', description: 'Dragon de Chine (Electronics) was founded by our Chairman, Michel Lan Kwet Hian, G.O.S.K., at La Rue La Chaussée, Port Louis. Our very first product, the NEC Vacuum Tube Radio from Japan, marked the start of a journey to bring technology into Mauritian Homes.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/1965_.webp' },
  { id: 2, year: '1970', title: 'The First Color TV in Mauritius', description: 'We were among the pioneers to introduce color television, transforming the way families enjoyed entertainment together.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/1970_.webp' },
  { id: 3, year: '1975', title: 'Partnership with Ariston', description: 'Ariston appointed Dragon de Chine (Electronics) as its Sole Distributor, marking the start of a partnership that still thrives today.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/1975_.webp' },
  { id: 4, year: '1985', title: 'Local Assembly for Mauritius', description: 'Faced with high import duties and the government\'s incentive, we began assembling NEC TVs from complete knock-down. Soon after, we also assembled Ariston Free Standing Cookers – making modern appliances more accessible to Mauritians.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/1985_.webp' },
  { id: 5, year: '1988', title: 'Building the Future', description: 'Our Chairman held key meetings with SHARP and NEC in Japan. Around this same period, Michel LAN KWET HIAN purchased this property to build and enhance the bright future of Dragon de Chine (Electronics)', image: 'https://dragonelectronics.mu/assets/img/aboutUs/1987_1.webp' },
  { id: 6, year: '1989', title: 'Partnership with LG (then Goldstar)', description: 'Dragon de Chine was appointed Sole Distributor for Goldstar, now known as LG Electronics, laying the foundation for a strong and lasting partnership.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/1989_.webp' },
  { id: 7, year: '1990', title: 'A New Identity & Dragon House', description: 'The company evolved into Dragon Electronics. At the same time, we introduced personal computers, key telephone systems, and PABX systems in Mauritius. The completion of the Dragon House which is our current location and comprises of the Head Office, Service Centre & Warehouse was effected.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/1990_2.webp' },
  { id: 8, year: '1991', title: 'Rose Hill Shop Opens', description: 'Rose Hill shop opened at Les Galeries Evershine', image: 'https://dragonelectronics.mu/assets/img/aboutUs/1991_.webp' },
  { id: 9, year: '1993', title: 'Quatre Bornes Expansion', description: 'Quatre Bornes shop opened at Orchard Centre', image: null },
  { id: 10, year: '1995', title: 'Sponsoring Football', description: 'Goldstar, now known as LG sponsored Football Club Sunrise S.C', image: 'https://dragonelectronics.mu/assets/img/aboutUs/1995_.webp' },
  { id: 11, year: '1997', title: 'Built-In Innovation', description: 'Launch of Ariston Built-In Appliance', image: null },
  { id: 12, year: '1999', title: 'Roche Bois Location', description: 'Roche Bois shop opened at Dragon House', image: null },
  { id: 13, year: '2002', title: 'Eco-Friendly Innovation', description: 'First to launch LG CFC-Free Air Conditioners in Mauritius', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2002_.webp' },
  { id: 14, year: '2004', title: 'Mobile & Curepipe', description: 'Launch of LG Mobile Phones and opening of Curepipe shop at Arcade Salaffa', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2004_1.webp' },
  { id: 15, year: '2008', title: 'Inverter Technology', description: 'First to introduce LG Inverter Technology Air Conditioner', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2008_.webp' },
  { id: 16, year: '2011', title: 'First LG Brand Shop', description: 'Opened the first Dragon Electronics LG Brand Shop at Bagatelle Mall, Moka – It was the second LG Brand Shop to be opened in the Sub-Saharan region, only a few days after the one at Canal Walk in Cape Town, South Africa.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2011_.webp' },
  { id: 17, year: '2012', title: 'Brand Shop Expansion', description: 'Second Dragon Electronics LG Brand Shop at Grand Baie La Croisette, followed by the conversion of all six existing Shops into LG Brand Shops', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2012_.webp' },
  { id: 18, year: '2013', title: 'Best Performing Distributor', description: 'LG Electronics South Africa awarded Dragon Electronics as the Best Performing Distributor.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2013_.webp' },
  { id: 19, year: '2014', title: 'Celebrating 50 Years', description: 'Our Golden Jubilee came with a refreshed corporate identity and the Best Partnership Award from LG Electronics South Africa.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2014_1.webp' },
  { id: 20, year: '2015', title: 'Ninth LG Brand Shop - Flacq', description: 'Opening of the Dragon Electronics, Ninth LG Brand Shop in Flacq Coeur de Ville', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2015_2.webp' },
  { id: 21, year: '2015', title: 'Best Growth Award', description: 'Ariston awarded Dragon Electronics the Best Growth title', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2015_3.webp' },
  { id: 22, year: '2016', title: 'Tenth LG Brand Shop - Goodlands', description: 'Opening of the Dragon Electronics, Tenth LG Brand Shop in Goodlands', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2016_1.webp' },
  { id: 23, year: '2016', title: 'Eleventh LG Brand Shop - Mahébourg', description: 'Opening of the Dragon Electronics, Eleventh LG Brand Shop in Mahébourg', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2016_2.webp' },
  { id: 24, year: '2016', title: 'Best In-Store Display', description: 'Ariston granted Dragon Electronics the Best In-Store Display title', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2016_3.webp' },
  { id: 25, year: '2017', title: 'Twelfth Shop - Rivière Noire', description: 'Opening of the Dragon Electronics, Twelfth LG Brand Shop at Rivière Noire, Ruisseau Créole', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2017_.webp' },
  { id: 26, year: '2017', title: 'Best In-Store Display Again', description: 'Ariston granted Dragon Electronics the Best In-Store Display title.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2017_2.webp' },
  { id: 27, year: '2018', title: 'Distributor of the Year', description: 'Ariston granted Dragon Electronics the Distributor of the Year title.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2018_1.webp' },
  { id: 28, year: '2019', title: '30 Years with LG', description: 'We proudly celebrated three decades of partnership with LG and opened our 13th LG Brand Shop at Phoenix, Le Valentina.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2019_2.webp' },
  { id: 29, year: '2019', title: 'Most Improved Title', description: 'LG Electronics Middle East & Africa Service Operations awarded Dragon Electronics the Most Improved title.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2019_3.webp' },
  { id: 30, year: '2020', title: 'Eco-Friendly R32 Refrigerant', description: 'First in Mauritius to launch LG Air Conditioner with eco-friendly R32 Refrigerant Gas', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2020_1.webp' },
  { id: 31, year: '2020', title: 'G.O.S.K. Award', description: 'On the National Day Celebrations on 12 March 2020, Michel LAN KWET HIAN, Chairman of Dragon Electronics, was elevated to the rank of Grand Officer of the Order of the Star and Key of the Indian Ocean (G.O.S.K.) for distinguished contribution in the field of Business.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2020_2.webp' },
  { id: 32, year: '2020', title: 'Business-To-Business Department', description: 'Creation of Business-To-Business [B2B]: The purpose of this department is to offer the following products: Commercial Air Conditioner, HVAC System, Digital Signage, Interactive Digital Display, Hotel TV & Outdoor LED Signage.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2020_3.webp' },
  { id: 33, year: '2021', title: 'Facility Transformation', description: 'Transformation of our Head Office, Service Centre facility and Warehouse facility intended for providing the highest quality and standard of service.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2021_1.webp' },
  { id: 34, year: '2021', title: 'Best Moment of Truth Award', description: 'Awarded Best Moment of Truth Title in Home Appliances Category at the LG Middle East & Africa Service Skill Olympiad', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2021_3.webp' },
  { id: 35, year: '2021', title: 'LED Solutions Certification', description: 'LG Electronics Middle East & Africa certified that Dragon Electronics is authorized to implement LG Electronics LED Solutions after completion of the LED Partner Training Program.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2021_4.webp' },
  { id: 36, year: '2021', title: 'Most Improved in MEA', description: 'Dragon Electronics was awarded the Most Improved title in LG Electronics Middle East & Africa.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2021_5.jpg' },
  { id: 37, year: '2022', title: 'Customer Relationship Team', description: 'Creation of Customer Relationship Team (CRT): The purpose of creating the Customer Relationship Team is to offer a uniquely personalized service to our customers in Mauritius and from abroad.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2022_2.webp' },
  { id: 38, year: '2022', title: 'Partners in Excellence', description: 'Recognised as Partners in Excellence by LG Air Solutions South Africa', image: 'https://dragonelectronics.mu/assets/img/aboutUs/2022_3.webp' },
  { id: 39, year: '2022', title: 'Tribeca Mall Opening', description: 'Opened a new LG Brand Shop at Tribeca Mall, Trianon', image: 'https://dragonelectronics.mu/assets/img/aboutUs/Tribeca.jpg' },
  { id: 40, year: '2023', title: 'Best Service Marketing 2022', description: 'Awarded Best Service Marketing 2022 at LG Showcase 2023, Middle East & Africa', image: 'https://dragonelectronics.mu/assets/img/aboutUs/award-2023-.jpg' },
  { id: 41, year: '2023', title: 'Port Louis Renovation', description: 'Fully renovated our Port Louis, La Chaussée Brand Shop – redesigned for a modern and enhanced shopping experience', image: 'https://dragonelectronics.mu/assets/img/aboutUs/Dragon_electronics_port-louis_new_shop.jpg' },
  { id: 42, year: '2024', title: 'Bagatelle Mall Transformation', description: 'Our shop has undergone a full transformation for a brand-new shopping experience with more space and sleek design. All done to better serve our valued customers & visitors.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/Dragon_electronics_Bagatelle_new_shop.jpg' },
  { id: 43, year: '2024', title: '60th Anniversary Celebration', description: 'Celebrated our 60th Anniversary, receiving the Best Partnership Award from LG Electronics South Africa', image: 'https://dragonelectronics.mu/assets/img/aboutUs/60 years.jpg' },
  { id: 44, year: '2024', title: 'Ariston 60-Year Recognition', description: 'Honored with a special award from Ariston for 60 years of partnership', image: 'https://dragonelectronics.mu/assets/img/aboutUs/ariston.jpg' },
  { id: 45, year: '2024', title: 'Excellence Performance Award', description: 'Our Service Technician won the Excellent Performer Home Entertainment (HE) title at the 14th LG MEA Service Skill Olympiad', image: 'https://dragonelectronics.mu/assets/img/aboutUs/Prize-4th-MEA-SVC-Skill-Olympiad-2024-AWARDING-CEREMONY.jpg' },
  { id: 46, year: '2025', title: 'Most Improved in Africa', description: 'Dragon Electronics was awarded the Most Improved title in LG Electronics Middle East & Africa.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/mostimproved2025.jpg' },
  { id: 47, year: '2025', title: 'Curepipe Shop Renovation', description: 'Full Renovation of the LG Brand Shop at Curepipe, Arcade Salaffa - A total transformation of the shop, now offering a fresh look and a brand-new shopping experience.', image: 'https://dragonelectronics.mu/assets/img/aboutUs/Dragon_electronics_Curepipe_renovation_new_shop.jpg' },
  { id: 48, year: '2025', title: 'Service Excellence Recognition', description: 'LG Dragon Electronics Service Skill Olympiad 2025 - For continuous improvement Our Promise, The Service. The Service Skill Olympiad celebrates the talent, innovation and dedication of our Service Team in serving Our Customers at their very best.', image: null },
  { id: 49, year: '2025', title: 'Certificate of Appreciation', description: 'Dragon Electronics awarded a Certificate of Appreciation in recognition of conducting an outstanding 2025 Internal Skill Olympiad.', image: null },
  { id: 50, year: '2025', title: 'MASTER Technicians', description: 'Dragon Electronics Service Technicians were awarded MASTER Home Appliance Solution [HS] & MASTER Media Entertainment Solution [MS]', image: null },
  { id: 51, year: '2026', title: 'Our Team Party!', description: 'We honor our staff\'s dedication & excellence, share joyful moments and strengthen our bonds. Together as One Team DE, we grow stronger every day.', video: 'https://www.youtube.com/embed/LZeuRHU9Y24?si=VaRcshmPwYWXIvht' },
])

const itemRefs = ref([])
const visibleItems = ref(new Set())
const activeIndex = ref(0)
const currentYear = ref('1964')
const showSidebar = ref(false)
const timelineSection = ref(null)
const introSection = ref(null)
const closingSection = ref(null)
const sidebarContainer = ref(null)
const sidebarContent = ref(null)
const yearRefs = ref([])
const sidebarOffset = ref(0)

// #region agent log
fetch('http://127.0.0.1:7242/ingest/6d390f08-6ca8-4343-b967-ac5dffc71be2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'CompanyStory.vue:244',message:'Initial state on script load',data:{showSidebar:showSidebar.value},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1'})}).catch(()=>{});
// #endregion

// Get unique years for sidebar
const uniqueYears = computed(() => {
  return [...new Set(milestones.value.map(m => m.year))]
})

let observer = null
let firstItemObserver = null
let closingObserver = null

// Update sidebar scroll position to center current year
const updateSidebarScroll = () => {
  if (!sidebarContainer.value || !yearRefs.value.length) return
  
  const currentYearIndex = uniqueYears.value.indexOf(currentYear.value)
  if (currentYearIndex === -1) return
  
  const yearElement = yearRefs.value[currentYearIndex]
  if (!yearElement) return
  
  const containerHeight = sidebarContainer.value.offsetHeight
  const yearOffsetTop = yearElement.offsetTop
  
  // Center the current year in the container
  let offset = (containerHeight / 2) - yearOffsetTop - 30
  
  // Prevent first year from being hidden at the top (don't scroll up too much)
  const maxOffset = 0
  offset = Math.min(offset, maxOffset)
  
  sidebarOffset.value = offset
}

// Setup intersection observer for scroll animations and active tracking
const setupObserver = () => {
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const index = itemRefs.value.indexOf(entry.target)
        
        // Add to visible items when entering viewport
        if (entry.isIntersecting) {
          visibleItems.value.add(index)
        }
        
        // Update active index and current year based on which item is most centered
        if (entry.isIntersecting && entry.intersectionRatio > 0.3) {
          activeIndex.value = index
          const newYear = milestones.value[index]?.year || '1964'
          if (newYear !== currentYear.value) {
            currentYear.value = newYear
            updateSidebarScroll()
          }
        }
      })
    },
    {
      threshold: [0, 0.3, 0.5, 0.7, 1],
      rootMargin: '-20% 0px -30% 0px'
    }
  )

  itemRefs.value.forEach((el) => {
    if (el) observer.observe(el)
  })
}

// Simple logic: show sidebar when first timeline item is visible, hide when closing section appears
const setupFirstItemObserver = () => {
  if (!itemRefs.value.length || !itemRefs.value[0]) return
  
  firstItemObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/6d390f08-6ca8-4343-b967-ac5dffc71be2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'CompanyStory.vue:323',message:'firstItemObserver fired',data:{isIntersecting:entry.isIntersecting,boundingTop:entry.boundingClientRect.top,currentShowSidebar:showSidebar.value,scrollY:window.scrollY},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1'})}).catch(()=>{});
        // #endregion
        // Show sidebar if first item is in viewport OR has been scrolled past
        showSidebar.value = entry.isIntersecting || entry.boundingClientRect.top < 0
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/6d390f08-6ca8-4343-b967-ac5dffc71be2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'CompanyStory.vue:328',message:'firstItemObserver set showSidebar',data:{newShowSidebar:showSidebar.value,calculation:`${entry.isIntersecting} || ${entry.boundingClientRect.top < 0}`},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H1'})}).catch(()=>{});
        // #endregion
      })
    },
    {
      threshold: 0.2,
      rootMargin: '0px'
    }
  )
  
  firstItemObserver.observe(itemRefs.value[0])
}

// Hide sidebar when closing section appears
const setupClosingObserver = () => {
  if (!closingSection.value) return
  
  closingObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/6d390f08-6ca8-4343-b967-ac5dffc71be2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'CompanyStory.vue:349',message:'closingObserver fired',data:{isIntersecting:entry.isIntersecting,intersectionRatio:entry.intersectionRatio,currentShowSidebar:showSidebar.value,scrollY:window.scrollY,boundingTop:entry.boundingClientRect.top},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'H2,H4,H5'})}).catch(()=>{});
        // #endregion
        if (entry.isIntersecting) {
          showSidebar.value = false
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/6d390f08-6ca8-4343-b967-ac5dffc71be2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'CompanyStory.vue:355',message:'closingObserver hiding sidebar',data:{newShowSidebar:showSidebar.value},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'H4'})}).catch(()=>{});
          // #endregion
        } else if (entry.boundingClientRect.top < window.innerHeight) {
          // Only re-enable sidebar if closing section has exited viewport going UP (scrolling back up)
          // Don't enable on initial page load when closing section is far below
          showSidebar.value = true
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/6d390f08-6ca8-4343-b967-ac5dffc71be2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'CompanyStory.vue:364',message:'closingObserver showing sidebar (scrolled back up)',data:{newShowSidebar:showSidebar.value,boundingTop:entry.boundingClientRect.top,innerHeight:window.innerHeight},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'H2'})}).catch(()=>{});
          // #endregion
        }
      })
    },
    {
      threshold: 0.8,
      rootMargin: '-300px 0px 0px 0px'
    }
  )
  
  closingObserver.observe(closingSection.value)
}

// Scroll to specific year (first occurrence)
const scrollToYear = (year) => {
  const index = milestones.value.findIndex(m => m.year === year)
  if (index !== -1) {
    const element = itemRefs.value[index]
    if (element) {
      const yOffset = -100
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset
      window.scrollTo({ top: y, behavior: 'smooth' })
    }
  }
}

// Check if a year has been passed (for line color)
const isYearPassed = (year) => {
  const yearIndex = uniqueYears.value.indexOf(year)
  const currentYearIndex = uniqueYears.value.indexOf(currentYear.value)
  return yearIndex < currentYearIndex
}

onMounted(async () => {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/6d390f08-6ca8-4343-b967-ac5dffc71be2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'CompanyStory.vue:387',message:'onMounted start',data:{showSidebar:showSidebar.value,scrollY:window.scrollY},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H3'})}).catch(()=>{});
  // #endregion
  await nextTick()
  setupObserver()
  
  // Wait for refs to be populated
  setTimeout(() => {
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/6d390f08-6ca8-4343-b967-ac5dffc71be2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'CompanyStory.vue:395',message:'Setting up observers after timeout',data:{showSidebar:showSidebar.value,scrollY:window.scrollY},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'H3'})}).catch(()=>{});
    // #endregion
    setupFirstItemObserver()
    setupClosingObserver()
    updateSidebarScroll()
  }, 100)
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
  }
  if (firstItemObserver) {
    firstItemObserver.disconnect()
  }
  if (closingObserver) {
    closingObserver.disconnect()
  }
})
</script>

<style scoped>
/* Ken Burns zoom out effect for hero image */
@keyframes ken-burns-zoom-out {
  from {
    transform: scale(1.15);
  }
  to {
    transform: scale(1);
  }
}

.hero-image {
  animation: ken-burns-zoom-out 25s ease-out forwards;
}

/* Animation for hero text */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 1s ease-out;
}

/* Timeline item reveal animation */
.timeline-item.is-visible {
  opacity: 1 !important;
  transform: translateY(0) !important;
}

/* Smooth scroll with snap for mobile */
@media (max-width: 767px) {
  html {
    scroll-snap-type: y proximity;
    scroll-behavior: smooth;
  }
}

@media (min-width: 768px) {
  html {
    scroll-behavior: smooth;
  }
}

/* Primary color fallback */
:deep(.bg-primary) {
  background-color: var(--color-primary, #C40553);
}

:deep(.text-primary) {
  color: var(--color-primary, #C40553);
}
</style>

