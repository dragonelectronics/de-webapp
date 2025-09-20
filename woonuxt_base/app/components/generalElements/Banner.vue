<template>
  <section class="relative w-full">
    <img 
      :src="imageSrc" 
      :alt="alt"
      class="rounded-[60px] container w-full h-auto object-cover"
    />
  </section>
</template>

<script setup lang="ts">
interface BannerProps {
  imageSrc: string
  alt?: string
}

const props = withDefaults(defineProps<BannerProps>(), {
  alt: 'Banner image'
})
</script>

