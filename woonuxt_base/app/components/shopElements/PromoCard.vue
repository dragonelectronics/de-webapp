<template>
  <div 
    class="relative rounded-2xl md:rounded-3xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer group"
    @click="handleClick"
  >
    <!-- Image -->
    <div class="relative aspect-[4/5] md:aspect-[3/4] overflow-hidden">
      <img 
        :src="imageSrc" 
        :alt="alt"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      
      <!-- Gradient Overlay -->
      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
    </div>
    
    <!-- Content Overlay -->
    <div class="absolute inset-0 flex flex-col justify-end p-4 md:p-6 lg:p-8">
      <h3 
        class="text-white font-bold mb-3 md:mb-4 leading-tight"
        :class="headingSize"
      >
        {{ heading }}
      </h3>
      
      <button 
        class="bg-accent text-white px-6 py-2.5 md:px-8 md:py-3 rounded-lg font-semibold text-sm md:text-base hover:bg-accent-dark transition-colors duration-200 self-start shadow-md"
      >
        {{ buttonText }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
interface PromoCardProps {
  imageSrc: string
  alt?: string
  heading: string
  buttonText?: string
  link?: string
  headingSize?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<PromoCardProps>(), {
  alt: 'Promotional offer',
  buttonText: 'Shop Now',
  headingSize: 'medium'
})

const emit = defineEmits<{
  click: []
}>()

const headingSize = computed(() => {
  const sizes = {
    small: 'text-lg md:text-xl',
    medium: 'text-xl md:text-2xl',
    large: 'text-2xl md:text-3xl'
  }
  return sizes[props.headingSize]
})

const handleClick = () => {
  if (props.link) {
    navigateTo(props.link)
  }
  emit('click')
}
</script>

<style scoped>
/* Mobile-first responsive design */
@media (max-width: 639px) {
  .aspect-\[4\/5\] {
    aspect-ratio: 4 / 5;
  }
}

@media (min-width: 640px) {
  .aspect-\[3\/4\] {
    aspect-ratio: 3 / 4;
  }
}
</style>

