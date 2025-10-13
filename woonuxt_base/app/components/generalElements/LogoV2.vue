<script setup lang="ts">
const { siteName } = useAppConfig();
const faviconUrl = '/logo2white.png';
</script>

<template>
  <NuxtLink to="/" class="inline-flex items-center gap-2">
    <div class="flex items-center gap-2 text-lg font-bold">
      <img :src="faviconUrl" alt="Logo" class="object-contain h-auto w-[250px]" />
    </div>
  </NuxtLink>
</template>

