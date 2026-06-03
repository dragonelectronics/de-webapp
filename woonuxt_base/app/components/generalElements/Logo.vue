<script setup lang="ts">
const logoSrc = '/logo_DE_72_white.png';
</script>

<template>
  <NuxtLink to="/" class="inline-flex items-center gap-2">
    <img
      :src="logoSrc"
      alt="Logo"
      loading="eager"
      decoding="async"
      fetchpriority="high"
      class="object-contain h-12 w-auto max-w-[200px] sm:max-w-[250px]"
    />
  </NuxtLink>
</template>
