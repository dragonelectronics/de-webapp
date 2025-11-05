<script setup lang="ts">
const { isShowingSearch } = useSearching();
const isShopDropdownOpen = ref(false);
const isCareDropdownOpen = ref(false);
let closeShopTimeout: NodeJS.Timeout | null = null;
let closeCareTimeout: NodeJS.Timeout | null = null;

const closeShopDropdown = () => {
  if (closeShopTimeout) {
    clearTimeout(closeShopTimeout);
  }
  closeShopTimeout = setTimeout(() => {
    isShopDropdownOpen.value = false;
  }, 300);
};

const openShopDropdown = () => {
  if (closeShopTimeout) {
    clearTimeout(closeShopTimeout);
  }
  isShopDropdownOpen.value = true;
};

const toggleShopDropdown = () => {
  isShopDropdownOpen.value = !isShopDropdownOpen.value;
};

const closeCareDropdown = () => {
  if (closeCareTimeout) {
    clearTimeout(closeCareTimeout);
  }
  closeCareTimeout = setTimeout(() => {
    isCareDropdownOpen.value = false;
  }, 300);
};

const openCareDropdown = () => {
  if (closeCareTimeout) {
    clearTimeout(closeCareTimeout);
  }
  isCareDropdownOpen.value = true;
};

const toggleCareDropdown = () => {
  isCareDropdownOpen.value = !isCareDropdownOpen.value;
};
</script>

<template>
  <header class="relative z-40 bg-zinc-200">
    <!-- Mobile Header -->
    <div class="lg:hidden px-4">
      <div class="flex items-center justify-between py-2">
        <!-- Left: Menu Trigger -->
        <MenuTrigger />
        
        <!-- Center: Logo -->
        <Logo class="mr-1.5 lg:mr-0" />
        
        <!-- Right: Icons -->
        <div class="flex gap-1 lg:gap-4 items-center">
          <WishlistTrigger />
          <CartTrigger />
        </div>
      </div>
      
      <!-- Mobile Search Bar (Always Visible) -->
      <AutocompleteSearch class="w-full mb-4" />
    </div>

    <!-- Desktop Header -->
    <div class="hidden lg:block">
      <div class="container flex items-center justify-between py-4 px-4">
        <div class="flex items-center justify-start">
          <Logo class="mr-1.5 lg:mr-0" />
          <MainMenu 
            class="relative items-center gap-6 text-sm text-gray-500 lg:flex lg:px-4 flex-1" 
            :is-shop2-dropdown-open="isShopDropdownOpen"
            :is-care-dropdown-open="isCareDropdownOpen"
            @toggle-shop2-dropdown="toggleShopDropdown"
            @open-shop2-dropdown="openShopDropdown"
            @close-shop2-dropdown="closeShopDropdown"
            @toggle-care-dropdown="toggleCareDropdown"
            @open-care-dropdown="openCareDropdown"
            @close-care-dropdown="closeCareDropdown"
          />
        </div>
        <div class="flex justify-end items-center md:w-[250px] flex-1 ml-auto gap-4 md:gap-6">
          <AutocompleteSearch class="!w-[420px] flex-none" />
          <SearchTrigger />
          <div class="flex gap-4 items-center">
            <SignInLink />
            <WishlistTrigger />
            <CartTrigger />
          </div>
        </div>
      </div>
    </div>
    
    <!-- Shop Mega Menu (2-column, half-width) -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="transform scale-95 opacity-0"
      enter-to-class="transform scale-100 opacity-100"
      leave-active-class="transition duration-75 ease-in"
      leave-from-class="transform scale-100 opacity-100"
      leave-to-class="transform scale-95 opacity-0"
    >
      <div 
        v-if="isShopDropdownOpen" 
        @mouseenter="openShopDropdown"
        @mouseleave="closeShopDropdown"
        class="fixed top-20 left-1/2 transform -translate-x-1/2 bg-white border-l border-r border-b border-gray-200 rounded-b-[20px] shadow-xl z-50 w-1/2"
      >
        <div class="p-6">
          <div class="grid grid-cols-2 gap-8">
            <!-- Left Column (Top 8 by popularity) -->
            <div class="space-y-3">
              <NuxtLink
                to="shop/built-in-appliance"
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <div class="w-6 h-6 rounded flex items-center justify-center">
                  <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" d="M20.5 9h-17M9 6h.125M6 6h.125M15 6h.125M17.5 6h.125m1.378 15.004H4.997a2 2 0 0 1-2-2.001V4.997a2 2 0 0 1 2-2h14.006a2 2 0 0 1 2 2v14.006a2 2 0 0 1-2 2ZM5.569 12H18.43v6.431H5.57z"></path>
                </svg>
                </div>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Built-In Appliance</span>
              </NuxtLink>

              <NuxtLink
                to="/shop/tv"
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" d="M15.5 15h-7m-5.75 5.5V19a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v1.5M5.6 12h12.8c.56 0 .84 0 1.054-.109a1 1 0 0 0 .437-.437C20 11.24 20 10.96 20 10.4V3.6c0-.56 0-.84-.109-1.054a1 1 0 0 0-.437-.437C19.24 2 18.96 2 18.4 2H5.6c-.56 0-.84 0-1.054.109a1 1 0 0 0 .437.437C4 2.76 4 3.04 4 3.6v6.8c0 .56 0 .84.109 1.054a1 1 0 0 0 .437.437C4.76 12 5.04 12 5.6 12Z"></path>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">TV</span>
              </NuxtLink>

              <NuxtLink
                to="shop/washing-machine-dryer"
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" d="M20.78 8H3m13-2.5h2m-9.464 11a1.91 1.91 0 0 1 .584-2.536l.001-.001a1.91 1.91 0 0 1 2.193.037l1.372.999c.65.473 1.527.488 2.193.037l.001-.001a1.91 1.91 0 0 0 .584-2.536M5 21h13.779a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2Zm9.828-9.328a4 4 0 1 1-5.657 5.656 4 4 0 0 1 5.657-5.656Z"></path>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Washer & Dryer</span>
              </NuxtLink>

              <NuxtLink
                to="shop/refrigerator-freezer"
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" d="M19 11.11H5.5M16 14v2m0-10v2m1.25 13H6.75a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10.5a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2Z"></path>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Refrigerator</span>
              </NuxtLink>

              <NuxtLink
                to="shop/menu-aircon"
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" d="M18 13v-1a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v1m12-7h-2m-4 13.5V21m5.25-2.25L16.5 18m-9.75.75L7.5 18M19 13H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3Z"></path>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Air Conditioner & Dehumidifier</span>
              </NuxtLink>

              <NuxtLink 
                to="shop/kitchen-hood" 
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" d="M4 19.18v1m4.002-.173v.944m4.002-1.77v1m4.002-.117v.944m4.001-1.828v1m-2-6.676h-2.001m0-10.504v3.001l2.88 4.8M8.001 3v3.001l-2.879 4.8m3.381-4.797h7m4.003 10.001H4.501a1.5 1.5 0 0 1-1.5-1.5v-1.5a2 2 0 0 1 2-2.002h14.006a2 2 0 0 1 2 2.001v1.5a1.5 1.5 0 0 1-1.5 1.501Z"></path>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Kitchen Hood</span>
              </NuxtLink>

              <NuxtLink 
                to="shop/audio" 
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 5.2c0-1.12 0-1.68.218-2.108a2 2 0 0 1 .874-.874C5.52 2 6.08 2 7.2 2h9.6c1.12 0 1.68 0 2.108.218a2 2 0 0 1 .874.874C20 3.52 20 4.08 20 5.2v13.6c0 1.12 0 1.68-.218 2.108a2 2 0 0 1-.874.874C18.48 22 17.92 22 16.8 22H7.2c-1.12 0-1.68 0-2.108-.218a2 2 0 0 1-.874-.874C4 20.48 4 19.92 4 18.8z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.182 11.318a4.5 4.5 0 1 1-6.364 6.364 4.5 4.5 0 0 1 6.364-6.364" clip-rule="evenodd"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.06 13.44a1.5 1.5 0 1 1-2.12 2.12 1.5 1.5 0 0 1 2.12-2.12m0-8.5a1.5 1.5 0 1 1-2.12 2.12 1.5 1.5 0 0 1 2.12-2.12" clip-rule="evenodd"></path>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Audio</span>
              </NuxtLink>
            </div>

            <!-- Right Column (Remaining 8) -->
            <div class="space-y-3">
              <NuxtLink 
                to="shop/microwave" 
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
              <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
  <path stroke-linecap="round" stroke-linejoin="round" d="
    M1.2 5.44h21.54c.24 0 .44.2.44.44v11.41c0 .24-.2.44-.44.44H1.2a.44.44 0 0 1-.44-.44V5.88c0-.24.2-.44.44-.44Z 
    M17.64 5.44v12.29
    M19.04 8.81h2.85
    M20.44 13a1.16 1.16 0 1 1 0 2.32 1.16 1.16 0 0 1 0-2.32Z
    M3 7.68h12.4v7.63H3z
  " />
</svg>
                
              <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Microwave Oven</span>
              </NuxtLink>

              <NuxtLink 
                to="shop/vacuum-cleaner" 
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" d="M19.753 22A2.25 2.25 0 0 0 22 19.75a2.25 2.25 0 0 0-2.247-2.25 2.25 2.25 0 0 0-2.247 2.25A2.25 2.25 0 0 0 19.753 22Zm0 0H10.09a1.574 1.574 0 0 1-1.573-1.575 4.72 4.72 0 0 1 4.719-4.725h5.168a1.8 1.8 0 0 1 1.798 1.8M8.966 19.3h3.146a1.8 1.8 0 0 0 1.798-1.8v-1.8m-.899-.45V4.897A2.894 2.894 0 0 0 9.878 2.01a2.894 2.894 0 0 0-2.616 2.432L4.472 22M2 22h4.045"></path>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Vacuum Cleaner</span>
              </NuxtLink>

              <NuxtLink 
                to="shop/dishwashers" 
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" d="M21.004 8.999H2.996M10 5.997h4.002m5.002 15.007H4.997a2 2 0 0 1-2-2.001V4.997a2 2 0 0 1 2-2h14.006a2 2 0 0 1 2 2v14.006a2 2 0 0 1-2 2Zm-6.52-8.763 1.438 1.924a2.4 2.4 0 0 1-1.918 3.838 2.4 2.4 0 0 1-1.92-3.838l1.44-1.924a.6.6 0 0 1 .96 0Z"></path>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Dishwasher</span>
              </NuxtLink>

              <NuxtLink 
                to="shop/cooker" 
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 300 300" stroke="currentColor" stroke-width="80">
                  <g transform="translate(0.000000,300.000000) scale(0.100000,-0.100000)">
                    <path d="M520 2916 l0 -83 -75 -6 c-86 -6 -129 -26 -162 -77 l-23 -33 0 -1213 c0 -1189 0 -1214 19 -1224 11 -5 36 -10 55 -10 l36 0 0 -124 c0 -93 3 -126 14 -135 9 -8 51 -11 122 -9 l109 3 3 133 3 132 884 0 885 0 0 -123 c0 -82 4 -127 12 -135 16 -16 210 -16 226 0 8 8 12 53 12 135 l0 123 31 0 c17 0 39 5 50 10 19 10 19 35 19 1224 l0 1213 -23 33 c-37 56 -76 73 -188 78 l-99 5 0 83 0 84 -120 0 -120 0 0 -35 0 -35 85 0 85 0 0 -50 0 -50 -155 0 -155 0 0 65 0 65 -35 0 -35 0 0 -65 0 -65 -150 0 -150 0 0 50 0 50 85 0 85 0 0 35 0 35 -120 0 -120 0 0 -85 0 -85 -135 0 -135 0 0 85 0 85 -120 0 -120 0 0 -35 0 -35 85 0 85 0 0 -50 0 -50 -155 0 -155 0 0 65 0 65 -35 0 -35 0 0 -65 0 -65 -150 0 -150 0 0 50 0 50 85 0 85 0 0 35 0 35 -120 0 -120 0 0 -84z m2129 -192 c20 -25 21 -39 21 -290 l0 -264 -1170 0 -1170 0 0 264 c0 251 1 265 21 290 l20 26 1129 0 1129 0 20 -26z m21 -1504 l0 -880 -1170 0 -1170 0 0 880 0 880 1170 0 1170 0 0 -880z m-2120 -1050 l0 -100 -55 0 -55 0 0 100 0 100 55 0 55 0 0 -100z m2020 0 l0 -100 -55 0 -55 0 0 100 0 100 55 0 55 0 0 -100z"/>
                    <path d="M820 2638 c-26 -14 -57 -41 -75 -66 -26 -38 -30 -52 -30 -112 0 -60 4 -74 30 -111 114 -162 365 -86 365 111 0 150 -156 246 -290 178z m60 -178 c0 -131 -4 -138 -53 -99 -58 45 -58 153 0 198 49 39 53 32 53 -99z m108 104 c49 -34 66 -109 37 -164 -14 -27 -51 -60 -67 -60 -5 0 -8 54 -8 120 0 66 3 120 8 120 4 0 18 -7 30 -16z"/>
                    <path d="M1405 2643 c-74 -39 -115 -104 -115 -183 0 -197 251 -273 365 -111 26 37 30 51 30 111 0 60 -4 74 -30 111 -56 79 -173 113 -250 72z m45 -183 c0 -66 -4 -120 -9 -120 -4 0 -20 9 -33 20 -59 46 -63 144 -8 193 16 15 35 27 40 27 6 0 10 -48 10 -120z m123 99 c58 -45 58 -153 0 -198 -49 -39 -53 -32 -53 99 0 131 4 138 53 99z"/>
                    <path d="M2002 2639 c-67 -33 -112 -108 -112 -184 0 -17 11 -54 25 -82 68 -136 242 -151 339 -30 29 36 31 45 31 117 0 72 -2 81 -31 117 -66 81 -163 106 -252 62z m114 -66 c-6 -14 -103 -180 -113 -192 -9 -11 -34 29 -39 61 -12 73 51 148 125 148 27 0 32 -3 27 -17z m104 -113 c0 -53 -23 -91 -70 -115 -31 -16 -94 -21 -88 -7 2 5 30 54 63 110 59 101 60 102 78 81 11 -14 17 -38 17 -69z"/>
                    <path d="M391 1886 c-8 -9 -11 -52 -9 -127 l3 -114 38 -3 37 -3 0 -568 c0 -428 3 -570 12 -579 17 -17 1999 -17 2016 0 9 9 12 152 12 580 l0 568 35 0 c24 0 37 6 45 19 13 25 13 197 0 222 -10 19 -33 19 -1094 19 -914 0 -1085 -2 -1095 -14z m2119 -116 l0 -60 -1030 0 -1030 0 0 60 0 60 1030 0 1030 0 0 -60z m-82 -677 l2 -543 -950 0 -950 0 0 538 c0 296 3 542 7 545 3 4 430 6 947 5 l941 -3 3 -542z"/>
                    <path d="M1305 1305 c-71 -46 -131 -88 -132 -92 -1 -4 6 -19 16 -32 l18 -24 131 84 c72 46 131 89 131 95 1 7 -7 21 -16 33 -18 21 -18 21 -148 -64z"/>
                    <path d="M1455 1129 c-143 -93 -262 -174 -263 -180 -2 -5 3 -21 12 -34 l16 -24 263 170 c144 94 266 174 270 179 9 8 -20 61 -32 59 -3 0 -123 -77 -266 -170z"/>
                    <path d="M1596 935 c-71 -46 -131 -87 -134 -90 -8 -7 19 -55 31 -55 8 0 247 150 265 165 3 3 -26 65 -31 65 -1 0 -60 -38 -131 -85z"/>
                  </g>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Free Standing Cooker</span>
              </NuxtLink>

              <NuxtLink 
                to="shop/styler-5-2kg-clothing-care-made-in-korea" 
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <div class="w-6 h-6 rounded flex items-center justify-center">
                  <svg class="w-6 h-6 text-primary" xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" fill="none">
                 <!-- Outer rounded rectangle -->
                <rect x="8.72" y="0.74" width="6.55" height="22.44" rx="0.68" ry="0.68"/>
  
                  <!-- Horizontal lines -->
                <line x1="10.29" y1="6.38" x2="11.2" y2="6.38"/>
              <line x1="11.54" y1="6.38" x2="12.46" y2="6.38"/>
              <line x1="12.8"  y1="6.38" x2="13.71" y2="6.38"/>
    
              <line x1="10.29" y1="8.29" x2="11.2" y2="8.29"/>
              <line x1="11.54" y1="8.29" x2="12.46" y2="8.29"/>
              <line x1="12.8"  y1="8.29" x2="13.71" y2="8.29"/>
                </svg>
                </div>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Steam Clothing Care</span>
              </NuxtLink>

              <NuxtLink 
                to="shop/electric-fan" 
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m9 2 .33.658c.113.228.17.342.235.441A2 2 0 0 0 11 3.986c.118.014.245.014.5.014s.382 0 .5-.014a2 2 0 0 0 1.435-.887c.065-.099.122-.213.236-.44L14 2m-2.5 11V4.5m0 8.5c-.465 0-.697 0-.89.038a2 2 0 0 0-1.572 1.572C9 14.803 9 15.035 9 15.5m2.5-2.5c.465 0 .697 0 .89.038a2 2 0 0 1 1.572 1.572c.038.193.038.675.038 1.14M10 18H4.2c-1.12 0-1.68 0-2.108-.218a2 2 0 0 1-.874-.874C1 16.48 1 15.92 1 14.8V14l8 1.75m4 .25h5.8c1.12 0 1.68 0 2.108.218a2 2 0 0 1 .874.874C22 17.52 22 18.88 22 20l-8-1.5V20c0 3-5 3-5 0v-1.5"></path>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Fan</span>
              </NuxtLink>

              <NuxtLink 
                to="shop/small-kitchen-appliances" 
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" d="M16.47 11.36v2.548M3.053 7.56h17.894C21.53 7.56 22 7.11 22 6.554V5.025C22 2.802 20.115 2 17.79 2H6.21C3.886 2 2 2.802 2 5.025v1.53c0 .555.471 1.006 1.053 1.006Zm.706 0h3.038c.088 0 .16.068.16.152v11.535c0 .085.071.153.16.153h13.27c.089 0 .16.069.16.153v2.507a.157.157 0 0 1-.16.152H2.16A.157.157 0 0 1 2 22.06v-2.507c0-.084.072-.153.16-.153h1.279c.088 0 .16-.068.16-.153V7.713c0-.084.072-.152.16-.152ZM16.31 19.4c2.727 0 4.949-2.073 5.034-4.662.002-.084-.07-.153-.158-.153h-9.753a.154.154 0 0 0-.158.153c.085 2.589 2.306 4.662 5.035 4.662Zm-2.16-8.949h4.478c.088 0 .16-.068.16-.153V7.701a.157.157 0 0 0-.16-.153h-4.477a.157.157 0 0 0-.16.153v2.598c0 .085.072.153.16.153Z"></path>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Small Appliance</span>
              </NuxtLink>
              <!-- <NuxtLink 
                to="/menu-pc" 
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                  <path stroke-linecap="round" d="m7.217 5.39 10.465-1.22C19.98 3.902 22 5.68 22 7.973c0 2.291-2.02 4.07-4.318 3.802l-10.465-1.22m0-5.166v5.167m0-5.167L3.145 4.045A.868.868 0 0 0 2 4.862v6.221a.868.868 0 0 0 1.145.817l4.072-1.344m6.957.86 4.348.431v6.745c0 .778-.637 1.408-1.422 1.408a1.42 1.42 0 0 1-1.4-1.156z"></path>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Personal Care</span>
              </NuxtLink> -->

              <!-- <NuxtLink 
                to="/menu-iron" 
                class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeShopDropdown"
              >
                <svg class="w-6 h-6 text-primary" fill="none" viewBox="0 0 300 300" stroke="currentColor" stroke-width="60">
                  <g transform="translate(0.000000,300.000000) scale(0.100000,-0.100000)">
                    <path d="M2714 2455 c-7 -18 -1 -65 16 -126 15 -53 9 -88 -24 -126 -23 -27 -25 -27 -44 -10 -30 27 -54 18 -119 -41 l-58 -54 -505 1 c-415 1 -521 -1 -595 -14 -358 -62 -680 -274 -918 -606 -83 -117 -192 -331 -237 -466 -33 -102 -34 -103 -65 -103 -49 0 -55 -14 -55 -121 0 -75 4 -101 16 -113 14 -14 143 -16 1273 -16 990 0 1261 3 1273 13 13 10 17 38 20 152 3 118 7 146 25 180 26 49 55 76 111 104 24 12 45 28 48 35 8 21 -123 692 -146 743 -11 26 -28 55 -37 65 -16 17 -14 21 25 61 40 41 53 79 32 92 -6 4 0 19 16 38 36 42 54 88 54 134 -1 39 -29 158 -43 181 -11 17 -56 15 -63 -3z m-72 -362 c18 -16 18 -17 -3 -39 -20 -22 -23 -22 -46 -7 l-24 16 22 23 c27 29 27 29 51 7z m-146 -90 c67 -23 146 -102 167 -168 27 -84 130 -649 118 -653 -5 -2 -28 -17 -51 -33 -54 -39 -97 -109 -111 -181 l-12 -58 -1158 0 c-1038 0 -1159 2 -1159 15 0 24 68 201 106 278 185 367 486 645 822 757 159 53 219 58 748 59 425 1 486 -1 530 -16z m112 -1215 l-3 -43 -1205 0 -1205 0 -3 43 -3 42 1211 0 1211 0 -3 -42z"/>
                    <path d="M1668 1820 c-220 -27 -421 -175 -509 -377 -33 -75 -39 -104 -28 -124 9 -18 36 -19 724 -19 l714 0 20 26 c12 15 21 37 21 49 0 13 -20 110 -45 216 -32 135 -52 200 -66 214 -19 19 -34 20 -392 21 -204 1 -402 -2 -439 -6z m817 -247 c21 -93 40 -174 43 -180 3 -10 -40 -13 -197 -13 l-201 0 0 90 c0 78 -2 91 -19 100 -11 6 -87 10 -175 10 -187 0 -186 1 -186 -122 l0 -78 -260 0 c-172 0 -260 3 -260 10 0 29 57 117 115 179 43 46 88 81 134 105 121 63 133 65 572 65 l395 1 39 -167z m-437 -135 l3 -58 -106 0 -105 0 0 60 0 61 103 -3 102 -3 3 -57z"/>
                    <path d="M1130 1100 c-8 -14 -8 -26 0 -40 10 -19 21 -20 380 -20 322 0 371 2 384 16 19 18 19 20 6 45 -10 18 -25 19 -385 19 -364 0 -375 -1 -385 -20z"/>
                  </g>
                </svg>
                <span class="text-sm text-gray-700 group-hover:text-primary transition-colors">Iron</span>
              </NuxtLink> -->
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Powered by Care Dropdown -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="transform scale-95 opacity-0"
      enter-to-class="transform scale-100 opacity-100"
      leave-active-class="transition duration-75 ease-in"
      leave-from-class="transform scale-100 opacity-100"
      leave-to-class="transform scale-95 opacity-0"
    >
      <div 
        v-if="isCareDropdownOpen" 
        @mouseenter="openCareDropdown"
        @mouseleave="closeCareDropdown"
        class="fixed top-20 left-1/2 transform -translate-x-1/2 bg-white border-l border-r border-b border-gray-200 rounded-b-[20px] shadow-xl z-50 w-80"
      >
        <div class="p-6">
          <div class="space-y-3">
            <!-- Option 1 -->
            <NuxtLink
              to="#"
              class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
              @click="closeCareDropdown"
            >
              <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <svg class="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <span class="text-sm font-medium text-gray-900 group-hover:text-primary transition-colors">Care Service</span>
                <p class="text-xs text-gray-500">Professional care services</p>
              </div>
            </NuxtLink>

            <!-- Option 2 -->
            <NuxtLink
              to="#"
              class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
              @click="closeCareDropdown"
            >
              <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <svg class="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <span class="text-sm font-medium text-gray-900 group-hover:text-primary transition-colors">Care Guide</span>
                <p class="text-xs text-gray-500">Learn how to care for your products</p>
              </div>
            </NuxtLink>

            <!-- Option 3 -->
            <NuxtLink
              to="#"
              class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
              @click="closeCareDropdown"
            >
              <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <svg class="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 2.25a9.75 9.75 0 100 19.5 9.75 9.75 0 000-19.5z" />
                </svg>
              </div>
              <div>
                <span class="text-sm font-medium text-gray-900 group-hover:text-primary transition-colors">Care Support</span>
                <p class="text-xs text-gray-500">Get help with your care needs</p>
              </div>
            </NuxtLink>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>
