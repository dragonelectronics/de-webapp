<template>
  <section class="relative w-full">
    <div :class="contentBelowOnMobile ? 'container mx-auto' : ''">
      <img 
        :src="imageSrc" 
        :alt="alt"
        class="w-full h-auto object-cover"
        :class="[imageRoundingClass]"
      />
      
      <!-- Desktop overlay (hidden on mobile when contentBelowOnMobile) -->
      <div 
        v-if="(heading || paragraph || buttonText) && (!contentBelowOnMobile || !isMobileView)"
        class="absolute inset-0 flex"
        :class="[contentPosition, verticalAlignment, contentBelowOnMobile ? 'hidden md:flex' : '']"
      >
        <div class="container mx-auto w-full">
          <div 
            class="space-y-4 px-10"
            :class="[contentAlignment, contentWidthClass, overlayBottomPaddingClass]"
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
              class="text-base leading-relaxed sm:text-sm font-bold"
              :class="[effectiveParagraphColor, paragraphAlignClass]"
            >
              {{ paragraph }}
            </p>
            
            <button 
              v-if="buttonText"
              class="px-6 py-3 font-semibold rounded-lg transition-colors duration-200"
              :class="[buttonClass, buttonSpacingClass]"
              @click="handleButtonClick"
            >
              {{ buttonText }}
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile content below image (only when contentBelowOnMobile) -->
      <div 
        v-if="contentBelowOnMobile && (heading || paragraph || buttonText)"
        class="md:hidden bg-[#f5f0eb] rounded-b-[3rem] px-6 pt-0 pb-5 space-y-2.5 text-center -mt-[50px]"
      >
        <h2 
          v-if="heading"
          class="text-xl font-bold text-gray-900"
        >
          {{ heading }}
        </h2>
        
        <p 
          v-if="paragraph"
          class="text-sm leading-relaxed text-gray-700 font-bold"
        >
          {{ paragraph }}
        </p>
        
        <button 
          v-if="buttonText"
          class="px-6 py-2.5 font-semibold rounded-lg transition-colors duration-200"
          :class="buttonClass"
          @click="handleButtonClick"
        >
          {{ buttonText }}
        </button>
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
  /** When true, overlay copy spans full container width instead of max-w-md */
  fullWidthContent?: boolean
  /** When true, paragraph uses dark text regardless of textColor (e.g. light headline + black body) */
  paragraphDark?: boolean
  /** Override text alignment for the paragraph only (heading/button follow contentPosition) */
  paragraphAlign?: 'left' | 'center' | 'right'
  /** On mobile, render content below image instead of overlaying it */
  contentBelowOnMobile?: boolean
}

const props = withDefaults(defineProps<BannerProps>(), {
  alt: 'Banner image',
  contentPosition: 'left',
  verticalAlign: 'center',
  textColor: 'light',
  buttonVariant: 'accent',
  fullWidthContent: false,
  paragraphDark: false,
  contentBelowOnMobile: false
})

const isMobileView = ref(false)
const updateMobileView = () => { isMobileView.value = window.innerWidth < 768 }

onMounted(() => {
  if (props.contentBelowOnMobile) {
    updateMobileView()
    window.addEventListener('resize', updateMobileView)
  }
})

onUnmounted(() => {
  if (props.contentBelowOnMobile) {
    window.removeEventListener('resize', updateMobileView)
  }
})

const emit = defineEmits<{
  buttonClick: []
}>()

const hasMobileBelowContent = computed(
  () => !!(props.heading || props.paragraph || props.buttonText),
)

const imageRoundingClass = computed(() => {
  if (!props.contentBelowOnMobile) return 'container rounded-[3rem]'
  if (hasMobileBelowContent.value) return 'rounded-t-[3rem] rounded-b-none md:rounded-[3rem]'
  return 'rounded-[3rem]'
})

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

const contentWidthClass = computed(() =>
  props.fullWidthContent ? 'w-full max-w-none' : 'max-w-md'
)

const effectiveParagraphColor = computed(() =>
  props.paragraphDark ? 'text-black' : paragraphColor.value
)

const paragraphAlignClass = computed(() => {
  if (!props.paragraphAlign) return ''
  const map = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  } as const
  return map[props.paragraphAlign]
})

/** Breathing room above the image edge when content is bottom-aligned */
const overlayBottomPaddingClass = computed(() =>
  props.verticalAlign === 'bottom' ? 'pb-5 sm:pb-5 md:pb-5' : ''
)

const buttonSpacingClass = computed(() =>
  props.verticalAlign === 'bottom' ? 'mb-0' : 'mb-8'
)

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

