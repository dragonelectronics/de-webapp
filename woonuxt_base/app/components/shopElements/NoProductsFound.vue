<script setup lang="ts">
const { t } = useI18n();
const { resetFilter } = useFiltering();
</script>

<template>
  <div class="flex flex-col items-center justify-center py-8">
    <img src="/images/empty.svg" alt="No Products Found" class="w-48 mb-8" />
    <h3 class="mb-4 text-xl font-bold">{{ t('messages.shop.noProductsFound.title') }}</h3>
    <p class="text-center text-gray-600">{{ t('messages.shop.noProductsFound.subText') }}</p>
    <NuxtLink
      to="/products"
      class="bg-accent rounded-lg font-bold mt-8 text-center text-white text-sm w-full p-2 px-3 inline-block hover:bg-accent-dark"
      @click="resetFilter">
      {{ t('messages.shop.noProductsFound.clearFiltersAndSearch') }}
    </NuxtLink>
  </div>
</template>
