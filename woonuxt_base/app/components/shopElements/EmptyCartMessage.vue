<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <div class="flex flex-col items-center justify-center py-8">
    <img src="/images/empty.svg" alt="Empty Cart" class="w-48 mb-8" />
    <h3 class="mb-4 text-xl font-bold">{{ t('messages.shop.emptyCart') }}</h3>
    <NuxtLink
      to="/products"
      class="flex items-center justify-center gap-3 p-2 px-3 mt-4 font-semibold text-center text-white rounded-lg shadow-md bg-accent hover:bg-accent-dark">
      {{ t('messages.shop.continueShopping') }}
      <Icon name="ion:arrow-forward-outline" />
    </NuxtLink>
  </div>
</template>
