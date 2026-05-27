<script setup lang="ts">
const props = defineProps({
  product: { type: Object, required: true },
});

const isOpen = ref(false);

const twitterUrl = computed(() => `https://twitter.com/intent/tweet?text=${props.product.name}&url=${window.location.href}`);
const facebookUrl = computed(() => `https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`);
const pinterestUrl = computed(
  () => `https://pinterest.com/pin/create/button/?url=${window.location.href}&media=${props.product.image.sourceUrl}&description=${props.product.name}`,
);
const whatsappUrl = computed(() => {
  const text = `*${props.product.name}*\n${window.location.href}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
});
const showShare = () => {
  isOpen.value = true;
};
</script>

<template>
  <Transition name="fade" mode="out-in">
    <button type="button" v-if="!isOpen" class="flex items-center gap-2 mt-4 text-sm text-gray-400 cursor-pointer" @click="showShare">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="18" height="18">
        <circle cx="128" cy="256" r="48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" />
        <circle cx="384" cy="112" r="48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" />
        <circle cx="384" cy="400" r="48" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" />
        <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="32" d="M169.83 279.53l172.34 96.94M342.17 135.53l-172.34 96.94" />
      </svg>
      <span>{{ $t('messages.general.share') }}</span>
    </button>
    <div v-else class="flex items-center gap-2 mt-4 text-sm text-gray-400 cursor-pointer">
      <!-- Twitter -->
      <a :href="twitterUrl" target="_blank" title="Share on Twitter">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="18" height="18" fill="currentColor">
          <path
            d="M496 109.5a201.8 201.8 0 01-56.55 15.3 97.51 97.51 0 0043.33-53.6 197.74 197.74 0 01-62.56 23.5A99.14 99.14 0 00348.31 64c-54.42 0-98.46 43.4-98.46 96.9a93.21 93.21 0 002.54 22.1 280.7 280.7 0 01-203-101.3A95.69 95.69 0 0036 130.4c0 33.6 17.53 63.3 44 80.7A97.5 97.5 0 0135.22 199v1.2c0 47 34 86.1 79 95a100.76 100.76 0 01-25.94 3.4 94.38 94.38 0 01-18.51-1.8c12.51 38.5 48.92 66.5 92.05 67.3A199.59 199.59 0 0139.5 405.6a203 203 0 01-23.5-1.4A278.68 278.68 0 00166.74 448c181.36 0 280.44-147.7 280.44-275.8 0-4.2-.11-8.4-.31-12.5A198.48 198.48 0 00496 109.5z" />
        </svg>
      </a>
      <!-- Facebook -->
      <a :href="facebookUrl" target="_blank" title="Share on Facebook">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="18" height="18" fill="currentColor">
          <path
            d="M480 257.35c0-123.7-100.3-224-224-224s-224 100.3-224 224c0 111.8 81.9 204.47 189 221.29V322.12h-56.89v-64.77H221V208c0-56.13 33.45-87.16 84.61-87.16 24.51 0 50.15 4.38 50.15 4.38v55.13H327.5c-27.81 0-36.51 17.26-36.51 35v42h62.12l-9.92 64.77H291v156.54c107.1-16.81 189-109.48 189-221.31z"
            fill-rule="evenodd" />
        </svg>
      </a>
      <!-- WhatsApp -->
       <a :href="whatsappUrl" target="_blank" title="Share on WhatsApp"> 
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="18" height="18" fill="currentColor"> 
          <path d="M414.73 97.1A222.14 222.14 0 00256.94 32C134 32 33.92 131.58 33.87 254.56a222.25 222.25 0 0029.78 111.3L32 480l118.25-30.87a222.85 222.85 0 00106.6 27.11h.09c122.93 0 223-99.59 223.06-222.57a221.21 221.21 0 00-65.27-156.57zm-157.79 342.1h-.07a184.88 184.88 0 01-94.17-25.72l-6.76-4-70.17 18.32 18.73-68.4-4.41-7A183.46 183.46 0 0171.53 254.56c0-101.56 82.93-184.19 184.8-184.19a184.25 184.25 0 01130.6 54.09 183.59 183.59 0 0154.12 130.08c-.05 101.55-83 184.18-184.11 184.18zm101.21-137.93c-5.54-2.76-32.82-16.17-37.9-18-5.1-1.87-8.81-2.76-12.52 2.76s-14.37 18-17.62 21.75-6.49 4.14-12 1.38-23.4-8.62-44.57-27.49c-16.47-14.69-27.59-32.85-30.84-38.37s-.34-8.51 2.44-11.26c2.52-2.47 5.54-6.45 8.32-9.68s3.71-5.52 5.57-9.21.93-6.93-.46-9.69-12.52-30.16-17.16-41.31c-4.51-10.84-9.1-9.37-12.52-9.54-3.23-.16-6.95-.2-10.65-.2a20.42 20.42 0 00-14.82 6.93c-5.1 5.52-19.44 18.94-19.44 46.17s19.9 53.55 22.68 57.24 39.13 59.82 94.85 83.9a320.51 320.51 0 0031.64 11.69c13.3 4.22 25.41 3.63 34.97 2.2 10.67-1.59 32.82-13.39 37.45-26.32s4.64-24.06 3.24-26.38-5.11-3.72-10.64-6.48z" /> 
        </svg> 
      </a> 
      <!-- Pinterest -->
      <a :href="pinterestUrl" target="_blank" title="Share on Pinterest">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="18" height="18" fill="currentColor">
          <path
            d="M256.05 32c-123.7 0-224 100.3-224 224 0 91.7 55.2 170.5 134.1 205.2-.6-15.6-.1-34.4 3.9-51.4 4.3-18.2 28.8-122.1 28.8-122.1s-7.2-14.3-7.2-35.4c0-33.2 19.2-58 43.2-58 20.4 0 30.2 15.3 30.2 33.6 0 20.5-13.1 51.1-19.8 79.5-5.6 23.8 11.9 43.1 35.4 43.1 42.4 0 71-54.5 71-119.1 0-49.1-33.1-85.8-93.2-85.8-67.9 0-110.3 50.7-110.3 107.3 0 19.5 5.8 33.3 14.8 43.9 4.1 4.9 4.7 6.9 3.2 12.5-1.1 4.1-3.5 14-4.6 18-1.5 5.7-6.1 7.7-11.2 5.6-31.3-12.8-45.9-47-45.9-85.6 0-63.6 53.7-139.9 160.1-139.9 85.5 0 141.8 61.9 141.8 128.3 0 87.9-48.9 153.5-120.9 153.5-24.2 0-46.9-13.1-54.7-27.9 0 0-13 51.6-15.8 61.6-4.7 17.3-14 34.5-22.5 48a225.13 225.13 0 0063.5 9.2c123.7 0 224-100.3 224-224S379.75 32 256.05 32z" />
        </svg>
      </a>
    </div>
  </Transition>
</template>
