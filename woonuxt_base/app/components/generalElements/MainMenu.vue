<script setup lang="ts">
const { wishlistLink } = useAuth();
const route = useRoute();
const careButtonRef = ref<HTMLElement | null>(null);
const careDropdownPosition = ref({ top: 0, left: 0 });

const businessButtonRef = ref<HTMLElement | null>(null);
const businessDropdownPosition = ref({ top: 0, left: 0 });

interface Props {
  isShop2DropdownOpen?: boolean;
  isCareDropdownOpen?: boolean;
  isBusinessDropdownOpen?: boolean;
  dropdownTop?: number;
}

const props = defineProps<Props>();

function updateCareDropdownPosition() {
  if (careButtonRef.value && props.isCareDropdownOpen) {
    const rect = careButtonRef.value.getBoundingClientRect();
    careDropdownPosition.value = {
      top: props.dropdownTop ?? rect.bottom,
      left: rect.left + rect.width / 2
    };
  }
}

function updateBusinessDropdownPosition() {
  if (businessButtonRef.value && props.isBusinessDropdownOpen) {
    const rect = businessButtonRef.value.getBoundingClientRect();
    businessDropdownPosition.value = {
      top: props.dropdownTop ?? rect.bottom,
      left: rect.left + rect.width / 2
    };
  }
}

watch(() => props.isCareDropdownOpen, (open) => {
  if (open) {
    nextTick(() => updateCareDropdownPosition());
  }
});

watch(() => props.isBusinessDropdownOpen, (open) => {
  if (open) {
    nextTick(() => updateBusinessDropdownPosition());
  }
});

watch(() => props.dropdownTop, () => {
  if (props.isCareDropdownOpen) {
    updateCareDropdownPosition();
  }
  if (props.isBusinessDropdownOpen) {
    updateBusinessDropdownPosition();
  }
});

onMounted(() => {
  window.addEventListener('resize', updateCareDropdownPosition);
  window.addEventListener('resize', updateBusinessDropdownPosition);
  window.addEventListener('scroll', updateCareDropdownPosition, true);
  window.addEventListener('scroll', updateBusinessDropdownPosition, true);
});
onUnmounted(() => {
  window.removeEventListener('resize', updateCareDropdownPosition);
  window.removeEventListener('resize', updateBusinessDropdownPosition);
  window.removeEventListener('scroll', updateCareDropdownPosition, true);
  window.removeEventListener('scroll', updateBusinessDropdownPosition, true);
});
const emit = defineEmits<{
  'toggle-shop2-dropdown': [];
  'open-shop2-dropdown': [];
  'close-shop2-dropdown': [];
  'toggle-care-dropdown': [];
  'open-care-dropdown': [];
  'close-care-dropdown': [];
  'toggle-business-dropdown': [];
  'open-business-dropdown': [];
  'close-business-dropdown': [];
}>();

const toggleShopDropdown = () => {
  emit('toggle-shop2-dropdown');
};

const openShopDropdown = () => {
  emit('open-shop2-dropdown');
};

const closeShopDropdown = () => {
  emit('close-shop2-dropdown');
};

const toggleCareDropdown = () => {
  emit('toggle-care-dropdown');
};

const openCareDropdown = () => {
  emit('open-care-dropdown');
};

const closeCareDropdown = () => {
  emit('close-care-dropdown');
};

const toggleBusinessDropdown = () => {
  emit('toggle-business-dropdown');
};

const openBusinessDropdown = () => {
  emit('open-business-dropdown');
};

const closeBusinessDropdown = () => {
  emit('close-business-dropdown');
};

const shopPaths = [
  '/menu-aircon',
  '/audio',
  '/built-in-appliance',
  '/dehumidifier',
  '/dishwashers',
  '/electric-fan',
  '/cooker',
  '/kitchen-hood',
  '/microwave',
  '/refrigerator-freezer',
  '/small-appliance',
  '/steam-clothing-care',
  '/tv',
  '/vacuum-cleaner',
  '/washing-machine-dryer',
];

const businessPaths = [
  '/commercial-aircon',
  '/digital-signage-displays',
  '/iptv-displays',
];

function pathMatches(paths: string[]) {
  return paths.some((path) => route.path === path || route.path.startsWith(`${path}/`));
}

const isShopActive = computed(() => pathMatches(shopPaths));
const isBusinessActive = computed(() => pathMatches(businessPaths));
</script>

<template>
  <nav class="font-inter">
    <!-- Shop Dropdown (Desktop) -->
    <div class="relative hidden lg:block" @mouseleave="closeShopDropdown">
      <button 
        @click="toggleShopDropdown"
        @mouseenter="openShopDropdown"
        class="flex items-center gap-1 transition-colors"
        :class="isShopActive ? 'text-accent' : 'text-white hover:text-primary'"
        :aria-current="isShopActive ? 'page' : undefined"
      >
        {{ $t('messages.shop.shop') }}
        <svg 
          class="w-4 h-4 transition-transform duration-200" 
          :class="{ 'rotate-180': isShop2DropdownOpen }"
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
    </div>

    <!-- Business Dropdown (Desktop) -->
    <div class="relative hidden lg:block" @mouseleave="closeBusinessDropdown">
      <button
        ref="businessButtonRef"
        @click="toggleBusinessDropdown"
        @mouseenter="openBusinessDropdown"
        class="flex items-center gap-1 transition-colors"
        :class="isBusinessActive ? 'text-accent' : 'text-white hover:text-primary'"
        :aria-current="isBusinessActive ? 'page' : undefined"
      >
        Business
        <svg
          class="w-4 h-4 transition-transform duration-200"
          :class="{ 'rotate-180': isBusinessDropdownOpen }"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <Teleport to="body">
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="transform scale-95 opacity-0"
          enter-to-class="transform scale-100 opacity-100"
          leave-active-class="transition duration-75 ease-in"
          leave-from-class="transform scale-100 opacity-100"
          leave-to-class="transform scale-95 opacity-0"
        >
          <div
            v-if="isBusinessDropdownOpen"
            @mouseenter="openBusinessDropdown"
            @mouseleave="closeBusinessDropdown"
            class="menu-panel fixed bg-white border-l border-r border-b border-gray-200 rounded-b-[20px] shadow-xl z-50 w-80 -translate-x-1/2"
            :style="{ top: `${businessDropdownPosition.top}px`, left: `${businessDropdownPosition.left}px` }"
          >
            <div class="p-6">
              <div class="space-y-3">
                <NuxtLink
                  to="/commercial-aircon"
                  class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                  @click="closeBusinessDropdown"
                >
                  <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <svg class="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                      <path stroke-linecap="round" d="M18 13v-1a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v1m12-7h-2m-4 13.5V21m5.25-2.25L16.5 18m-9.75.75L7.5 18M19 13H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3Z" />
                    </svg>
                  </div>
                  <div>
                    <span class="text-sm font-medium text-gray-900 group-hover:text-primary transition-colors">Commercial Air Conditioner</span>
                  </div>
                </NuxtLink>
                <NuxtLink
                  to="/digital-signage-displays"
                  class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                  @click="closeBusinessDropdown"
                >
                  <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <svg class="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 17.25v1.007a3 3 0 01-2.991 2.993H5.25A3.75 3.75 0 011.5 17.25V6.75A3.75 3.75 0 015.25 3h13.5A3.75 3.75 0 0122.5 6.75v10.5a3.75 3.75 0 01-3.75 3.75H17.991a3 3 0 01-2.991-2.993V17.25m0 0h-6m6 0v-1.5m0 1.5v-1.5m0 0H9m6 0H9" />
                    </svg>
                  </div>
                  <div>
                    <span class="text-sm font-medium text-gray-900 group-hover:text-primary transition-colors">Digital Signage Solutions</span>
                  </div>
                </NuxtLink>
                <NuxtLink
                  to="/iptv-displays"
                  class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                  @click="closeBusinessDropdown"
                >
                  <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <svg class="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125z" />
                    </svg>
                  </div>
                  <div>
                    <span class="text-sm font-medium text-gray-900 group-hover:text-primary transition-colors">IPTV Solutions</span>
                  </div>
                </NuxtLink>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>
    </div>
    
    <NuxtLink class="hover:text-primary transition-colors lg:text-white" to="/about">{{ $t('messages.general.aboutUs') }}</NuxtLink>
    <NuxtLink class="hover:text-primary transition-colors lg:text-white" to="/contact">{{ $t('messages.general.contact') }}</NuxtLink>
    
    <!-- Powered by Care Dropdown (Desktop) -->
    <div class="relative hidden lg:block" @mouseleave="closeCareDropdown">
      <button 
        ref="careButtonRef"
        @click="toggleCareDropdown"
        @mouseenter="openCareDropdown"
        class="flex items-center gap-1 bg-accent text-white px-3 py-1.5 rounded-lg hover:bg-accent/90 transition-colors"
      >
        Powered by Care™
        <svg 
          class="w-4 h-4 transition-transform duration-200" 
          :class="{ 'rotate-180': isCareDropdownOpen }"
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <Teleport to="body">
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
            class="menu-panel fixed bg-white border-l border-r border-b border-gray-200 rounded-b-[20px] shadow-xl z-50 w-80 -translate-x-1/2"
            :style="{ top: `${careDropdownPosition.top}px`, left: `${careDropdownPosition.left}px` }"
          >
          <div class="p-6">
            <div class="space-y-3">
              <!-- Care Service - hidden for now -->
              <!-- <NuxtLink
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
              </NuxtLink> -->
              <NuxtLink
                to="/care-maintenance"
                class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeCareDropdown"
              >
                <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <svg class="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div>
                  <span class="text-sm font-medium text-gray-900 group-hover:text-primary transition-colors">Care & Maintenance</span>
                  <p class="text-xs text-gray-500">Learn how to care for your products</p>
                </div>
              </NuxtLink>
              <NuxtLink
                to="/service-request"
                class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                @click="closeCareDropdown"
              >
                <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <svg class="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 2.25a9.75 9.75 0 100 19.5 9.75 9.75 0 000-19.5z" />
                  </svg>
                </div>
                <div>
                  <span class="text-sm font-medium text-gray-900 group-hover:text-primary transition-colors">Service Request</span>
                  <p class="text-xs text-gray-500">Get expert appliance support</p>
                </div>
              </NuxtLink>
            </div>
          </div>
        </div>
        </Transition>
      </Teleport>
    </div>
    
   
<NuxtLink class="lg:hidden hover:text-primary transition-colors" :to="wishlistLink" :prefetch="false">Wishlist</NuxtLink>
    <NuxtLink class="lg:hidden hover:text-primary transition-colors" to="/my-account" :prefetch="false">My Account</NuxtLink>
  </nav>
</template>

<style scoped>
nav {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

nav a {
  text-decoration: none;
}

nav a:hover {
  text-decoration: none;
}

nav :deep(a.router-link-active:not([href="/"])),
nav :deep(a.router-link-exact-active) {
  color: var(--color-accent);
}

.menu-panel :deep(a.router-link-active span),
.menu-panel :deep(a.router-link-exact-active span) {
  color: var(--color-accent);
}
</style>
