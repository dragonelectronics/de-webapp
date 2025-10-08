<template>
  <section class="relative w-full">
    <img 
      :src="imageSrc" 
      :alt="alt"
      class="rounded-[60px] container w-full h-auto object-cover"
    />
    
    <!-- Optional Content Overlay -->
    <div 
      v-if="heading || paragraph || buttonText"
      class="absolute inset-0 flex"
      :class="[contentPosition, verticalAlignment]"
    >
      <div class="container mx-auto">
        <div 
          class="max-w-md space-y-4 px-10"
          :class="contentAlignment"
        >
          <h2 
            v-if="heading"
            class="text-3xl lg:text-4xl font-bold"
            :class="headingColor"
          >
            {{ heading }}
          </h2>
          
          <p 
            v-if="paragraph"
            class="text-lg"
            :class="paragraphColor"
          >
            {{ paragraph }}
          </p>
          
          <button 
            v-if="buttonText"
            class="px-6 py-3 font-semibold rounded-lg transition-colors duration-200 mb-8"
            :class="buttonClass"
            @click="handleButtonClick"
          >
            {{ buttonText }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
interface BannerProps {
  // Image
  imageSrc: string
  alt?: string
  
  // Content
  heading?: string
  paragraph?: string
  buttonText?: string
  
  // Positioning
  contentPosition?: 'left' | 'center' | 'right'
  verticalAlign?: 'top' | 'center' | 'bottom'
  
  // Styling
  textColor?: 'light' | 'dark'
  buttonVariant?: 'primary' | 'accent' | 'outline'
}

const props = withDefaults(defineProps<BannerProps>(), {
  alt: 'Banner image',
  contentPosition: 'left',
  verticalAlign: 'center',
  textColor: 'light',
  buttonVariant: 'accent'
})

const emit = defineEmits<{
  buttonClick: []
}>()

// Computed classes
const contentPosition = computed(() => {
  const positions = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end'
  }
  return positions[props.contentPosition]
})

const contentAlignment = computed(() => {
  const alignments = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  }
  return alignments[props.contentPosition]
})

const verticalAlignment = computed(() => {
  const alignments = {
    top: 'items-start',
    center: 'items-center',
    bottom: 'items-end'
  }
  return alignments[props.verticalAlign]
})

const headingColor = computed(() => {
  return props.textColor === 'light' ? 'text-white' : 'text-gray-900'
})

const paragraphColor = computed(() => {
  return props.textColor === 'light' ? 'text-white/90' : 'text-gray-700'
})

const buttonClass = computed(() => {
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-dark',
    accent: 'bg-accent text-white hover:bg-accent-dark',
    outline: props.textColor === 'light' 
      ? 'bg-white/90 text-gray-800 border border-white/30 hover:bg-white backdrop-blur-sm'
      : 'bg-white text-gray-800 border border-gray-300 hover:bg-gray-50'
  }
  return variants[props.buttonVariant]
})

// Event handlers
const handleButtonClick = () => {
  emit('buttonClick')
}
</script>

<style scoped>
/* Mobile-first responsive design */
@media (max-width: 639px) {
  .text-3xl {
    font-size: 1.875rem;
    line-height: 2.25rem;
  }
  
  .text-lg {
    font-size: 1rem;
    line-height: 1.5rem;
  }
  
  .px-6 {
    padding-left: 1rem;
    padding-right: 1rem;
  }
  
  .py-3 {
    padding-top: 0.5rem;
    padding-bottom: 0.5rem;
  }
  
  .space-y-4 > * + * {
    margin-top: 1rem;
  }
}

/* Tablet and up */
@media (min-width: 640px) {
  .text-3xl {
    font-size: 2.25rem;
    line-height: 2.5rem;
  }
}

/* Large screens */
@media (min-width: 1024px) {
  .text-4xl {
    font-size: 2.5rem;
    line-height: 1;
  }
}
</style>

