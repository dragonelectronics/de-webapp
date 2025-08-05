<script setup lang="ts">
const { wishlistLink } = useAuth();
</script>

<template>
  <nav class="font-inter">
    <NuxtLink class="hover:text-primary transition-colors" to="/">{{ $t('messages.general.home') }}</NuxtLink>
    <NuxtLink class="hover:text-primary transition-colors" to="/products">{{ $t('messages.general.allProducts') }}</NuxtLink>
    <NuxtLink class="hover:text-primary transition-colors" to="/categories">{{ $t('messages.shop.category', 2) }}</NuxtLink>
    <NuxtLink class="hover:text-primary transition-colors" to="/contact">{{ $t('messages.general.contact') }}</NuxtLink>
    <NuxtLink class="lg:hidden hover:text-primary transition-colors" :to="wishlistLink" :prefetch="false">Wishlist</NuxtLink>
    <NuxtLink class="lg:hidden hover:text-primary transition-colors" to="/my-account" :prefetch="false">My Account</NuxtLink>
  </nav>
</template>

<style scoped>
nav {
  @apply flex gap-6 items-center;
}
</style>
