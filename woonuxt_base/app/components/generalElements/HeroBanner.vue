<template>
  <section class="relative min-h-[600px] bg-white flex items-center">
    <div class="container mx-auto px-4">
      <div class="grid lg:grid-cols-2 gap-12 items-center">
        <!-- Left Panel - Text Content -->
        <div class="space-y-6">
          <div class="space-y-2">
            <span class="text-accent font-semibold tracking-wide uppercase text-sm">
              Official LG Reseller
            </span>
            <h1 class="text-4xl lg:text-6xl font-bold leading-tight text-gray-900">
              Experience 
              <span class="text-accent font-lg-headline"> Life's Good</span> 
              Technology
            </h1>
          </div>
          
          <p class="text-lg text-gray-600 max-w-lg">
            Discover premium electronics and appliances. From stunning OLED TVs to 
            innovative home appliances, we bring you the best in technology and design.
          </p>
          
          <div class="flex flex-col sm:flex-row gap-4">
            <button class="px-8 py-4 bg-accent text-white font-semibold rounded-lg hover:bg-accent-dark transition-colors duration-200">
              Shop Now
            </button>
            <button class="px-8 py-4 bg-white text-gray-800 font-semibold border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
              View Catalog
            </button>
          </div>
          
          <div class="flex items-center gap-8 pt-4">
            <div class="text-center">
              <div class="text-2xl font-bold text-accent">60+</div>
              <div class="text-sm text-gray-600">Years of Experience</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-accent">50K+</div>
              <div class="text-sm text-gray-600">Happy Customers</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-accent">99%</div>
              <div class="text-sm text-gray-600">Parts Available</div>
            </div>
          </div>
        </div>
        
        <!-- Right Panel - Image -->
        <div class="relative">
          <div class="absolute inset-0 bg-accent/5 rounded-2xl transform rotate-3"></div>
          <div class="relative z-10 w-full h-auto rounded-2xl shadow-2xl overflow-hidden">
            <video
              class="w-full h-auto object-cover"
              autoplay
              muted
              loop
              playsinline
              poster="/images/hero8.jpg"
            >
              <source src="/videos/TVs_OLED77G5WUA_Bright-Room-Ready_900x600.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
          <div class="absolute -bottom-4 -right-4 bg-accent text-white p-4 rounded-lg shadow-lg">
            <div class="text-xl font-bold">Up to 30% Off</div>
            <div class="text-sm">Limited Time Offer</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Mobile-first responsive design - scoped to this component only */
@media (max-width: 1023px) {
  .space-y-6 > * + * {
    margin-top: 1.5rem;
  }
  
  .text-4xl {
    font-size: 2.25rem;
    line-height: 2.5rem;
  }
  
  .flex.flex-col {
    flex-direction: column;
  }
  
  .gap-4 > * + * {
    margin-top: 1rem;
  }
}

@media (max-width: 639px) {
  .text-4xl {
    font-size: 1.875rem;
    line-height: 2.25rem;
  }
  
  .text-lg {
    font-size: 1rem;
    line-height: 1.5rem;
  }
  
  .px-8 {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }
  
  .py-4 {
    padding-top: 0.75rem;
    padding-bottom: 0.75rem;
  }
  
  .gap-8 {
    gap: 1.5rem;
  }
  
  .text-2xl {
    font-size: 1.5rem;
    line-height: 2rem;
  }
}

/* Ensure proper spacing on tablet */
@media (min-width: 640px) and (max-width: 1023px) {
  .flex.flex-col.sm\:flex-row {
    flex-direction: row;
  }
  
  .gap-4 > * + * {
    margin-left: 1rem;
    margin-top: 0;
  }
}

/* Large screen optimizations */
@media (min-width: 1024px) {
  .hero-banner-grid {
    grid-template-columns: 1fr 1fr;
  }
  
  .text-6xl {
    font-size: 3.75rem;
    line-height: 1;
  }
  
  .max-w-lg {
    max-width: 32rem;
  }
}
</style>
