<template>
  <section class="py-16">
    <div class="container mx-auto px-4">
      <div class="text-center mb-12">
        <h2 class="text-3xl font-bold mb-4 text-gray-900">Shop top appliances and electronics</h2>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          v-for="(category, index) in categories" 
          :key="index" 
          class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all duration-300 cursor-pointer hover:-translate-y-1"
        >
          <div class="flex items-start gap-4">
            <div :class="`p-3 rounded-full ${category.color}`">
              <CategoryIcons :name="category.icon" />
            </div>
            <div class="flex-1">
              <h3 class="font-semibold text-lg mb-1 text-gray-900">
                {{ category.title }}
              </h3>
              <p class="text-gray-600 text-sm mb-2">
                {{ category.description }}
              </p>
              <span class="text-xs text-accent font-medium">
                {{ category.count }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import CategoryIcons from './icons/CategoryIcons.vue';
const categories = [
  {
    icon: 'MonitorIcon',
    title: "TVs & Audio",
    description: "OLED, QNED & Smart TVs",
    count: "150+ Products",
    color: "bg-blue-50 text-blue-600"
  },
  {
    icon: 'HomeIcon',
    title: "Home Appliances", 
    description: "Refrigerators, Washers & More",
    count: "200+ Products",
    color: "bg-green-50 text-green-600"
  },
  {
    icon: 'ZapIcon',
    title: "Air Conditioner & Dehumidifier",
    description: "Cooling & Climate Control",
    count: "80+ Products",
    color: "bg-blue-50 text-blue-600"
  },
  {
    icon: 'HomeIcon',
    title: "Built-in Appliances",
    description: "Ovens, Dishwashers & More",
    count: "120+ Products",
    color: "bg-purple-50 text-purple-600"
  },
  {
    icon: 'StarIcon',
    title: "Audio",
    description: "Speakers & Sound Systems",
    count: "60+ Products",
    color: "bg-orange-50 text-orange-600"
  },
  {
    icon: 'SquareIcon',
    title: "Kitchen Appliances",
    description: "Microwaves, Coffee Makers & More",
    count: "90+ Products",
    color: "bg-red-50 text-red-600"
  }
];
</script>

<style scoped>
/* Custom icon components using SVG */
.MonitorIcon {
  width: 24px;
  height: 24px;
  fill: currentColor;
}

.HomeIcon {
  width: 24px;
  height: 24px;
  fill: currentColor;
}

.ZapIcon {
  width: 24px;
  height: 24px;
  fill: currentColor;
}

.StarIcon {
  width: 24px;
  height: 24px;
  fill: currentColor;
}

.SquareIcon {
  width: 24px;
  height: 24px;
  fill: currentColor;
}

/* Mobile-first responsive design */
@media (max-width: 767px) {
  .grid {
    grid-template-columns: 1fr;
  }
  
  .text-3xl {
    font-size: 1.875rem;
    line-height: 2.25rem;
  }
  
  .max-w-2xl {
    max-width: 100%;
  }
}

@media (min-width: 768px) and (max-width: 1023px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style> 