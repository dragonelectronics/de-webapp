<script setup lang="ts">
const { wishlistLink } = useAuth();

interface Props {
  isShop2DropdownOpen?: boolean;
  isCareDropdownOpen?: boolean;
}

const props = defineProps<Props>();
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
      <div class="flex items-center gap-1">
        <NuxtLink 
          to="/shop"
          class="hover:text-primary transition-colors font-bold text-black"
        >
          {{ $t('messages.shop.shop') }}
        </NuxtLink>
        <button 
          @click="toggleShopDropdown"
          @mouseenter="openShopDropdown"
          class="hover:text-primary transition-colors"
        >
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
    </div>
    
    <!-- Shop Links (Mobile) -->
    <div class="lg:hidden">
      <NuxtLink class="hover:text-primary transition-colors" to="/shop">{{ $t('messages.general.allProducts') }}</NuxtLink>
      <NuxtLink class="hover:text-primary transition-colors" to="/categories">{{ $t('messages.shop.category', 2) }}</NuxtLink>
      <NuxtLink class="hover:text-primary transition-colors" to="/shop?onSale=true">{{ $t('messages.shop.onSale') }}</NuxtLink>
      <NuxtLink class="hover:text-primary transition-colors" to="/shop?newArrivals=true">{{ $t('messages.shop.newArrivals') }}</NuxtLink>
    </div>
    <NuxtLink class="hover:text-primary transition-colors font-bold text-black" to="/contact">{{ $t('messages.general.aboutUs') }}</NuxtLink>
    <NuxtLink class="hover:text-primary transition-colors font-bold text-black" to="/contact">{{ $t('messages.general.contact') }}</NuxtLink>
    
    <!-- Powered by Care Dropdown (Desktop) -->
    <div class="relative hidden lg:block" @mouseleave="closeCareDropdown">
      <button 
        @click="toggleCareDropdown"
        @mouseenter="openCareDropdown"
        class="flex items-center gap-1 bg-accent text-white px-3 py-1.5 rounded-lg hover:bg-accent/90 transition-colors"
      >
        Powered by Care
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
