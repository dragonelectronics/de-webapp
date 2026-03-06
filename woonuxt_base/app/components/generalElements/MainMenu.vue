<script setup lang="ts">
const { wishlistLink } = useAuth();
const careButtonRef = ref<HTMLElement | null>(null);
const careDropdownPosition = ref({ top: 0, left: 0 });

interface Props {
  isShop2DropdownOpen?: boolean;
  isCareDropdownOpen?: boolean;
}

const props = defineProps<Props>();

function updateCareDropdownPosition() {
  if (careButtonRef.value && props.isCareDropdownOpen) {
    const rect = careButtonRef.value.getBoundingClientRect();
    careDropdownPosition.value = {
      top: 85, // Match Shop dropdown: below navbar (top-20 = 5rem)
      left: rect.left + rect.width / 2
    };
  }
}

watch(() => props.isCareDropdownOpen, (open) => {
  if (open) {
    nextTick(() => updateCareDropdownPosition());
  }
});

onMounted(() => {
  window.addEventListener('resize', updateCareDropdownPosition);
  window.addEventListener('scroll', updateCareDropdownPosition, true);
});
onUnmounted(() => {
  window.removeEventListener('resize', updateCareDropdownPosition);
  window.removeEventListener('scroll', updateCareDropdownPosition, true);
});
const emit = defineEmits<{
  'toggle-shop2-dropdown': [];
  'open-shop2-dropdown': [];
  'close-shop2-dropdown': [];
  'toggle-care-dropdown': [];
  'open-care-dropdown': [];
  'close-care-dropdown': [];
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
</script>

<template>
  <nav class="font-inter">
    <!-- Shop Dropdown (Desktop) -->
    <div class="relative hidden lg:block" @mouseleave="closeShopDropdown">
      <button 
        @click="toggleShopDropdown"
        @mouseenter="openShopDropdown"
        class="flex items-center gap-1 hover:text-primary transition-colors font-bold text-black"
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
    
    <!-- Shop Links (Mobile) - /shop now shows categories -->
    <div class="lg:hidden">
      <NuxtLink class="hover:text-primary transition-colors" to="/shop">{{ $t('messages.shop.category', 2) }}</NuxtLink>
    </div>
    <NuxtLink class="hover:text-primary transition-colors font-bold text-black" to="/about">{{ $t('messages.general.aboutUs') }}</NuxtLink>
    <NuxtLink class="hover:text-primary transition-colors font-bold text-black" to="/contact">{{ $t('messages.general.contact') }}</NuxtLink>
    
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
            class="fixed bg-white border-l border-r border-b border-gray-200 rounded-b-[20px] shadow-xl z-50 w-80 -translate-x-1/2"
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
                to="/care-guide"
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
                  <span class="text-sm font-medium text-gray-900 group-hover:text-primary transition-colors">Care Support</span>
                  <p class="text-xs text-gray-500">Get help with your care needs</p>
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
</style>
