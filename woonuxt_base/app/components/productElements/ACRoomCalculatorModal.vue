<script setup lang="ts">
import type { RoomDimensions } from '~/composables/useACCalculator';

const props = defineProps({
  modelOpen: { type: Boolean, default: false },
  currentProduct: { type: Object as PropType<any>, default: null }
});

const emit = defineEmits(['close']);

const { calculateBTU, extractProductBTU, findBestACCombination } = useACCalculator();
const { isAirConditioner } = useProductExtensions();

// Form state
const step = ref<'input' | 'results'>('input');
const dimensions = ref<RoomDimensions>({
  length: 10,
  width: 10,
  height: 2,
  facingSunset: false,
  ironRoof: false
});

// Results state
const recommendation = ref<any>(null);
const acCombination = ref<any>(null);
const isLoadingProducts = ref(false);

// Calculate cubic meters for display
const cubicMeters = computed(() => {
  return (dimensions.value.length * dimensions.value.width * dimensions.value.height).toFixed(1);
});

// Handle form submission
const handleCalculate = async () => {
  // Calculate BTU recommendation
  recommendation.value = calculateBTU(dimensions.value);
  
  // Fetch all air conditioner products
  isLoadingProducts.value = true;
  try {
    const { data } = await useAsyncGql('getProducts', {
      slug: ['menu-aircon', 'air-conditioner'],
      first: 100
    });
    
    if (data.value?.products?.nodes) {
      // Filter air conditioner products
      const allProducts = data.value.products.nodes.filter((p: any) => isAirConditioner(p));
      
      // Find best combination
      acCombination.value = findBestACCombination(allProducts, recommendation.value.requiredBTU);
    }
  } catch (error) {
    console.error('Failed to fetch products:', error);
  } finally {
    isLoadingProducts.value = false;
  }
  
  // Move to results step
  step.value = 'results';
};

// Reset and go back to input
const handleReset = () => {
  step.value = 'input';
  recommendation.value = null;
  acCombination.value = null;
};

// Close modal
const handleClose = () => {
  emit('close');
  // Reset after transition
  setTimeout(() => {
    handleReset();
  }, 300);
};

// Format BTU for display
const formatBTU = (btu: number) => {
  if (!btu || btu === 0) return '0 BTU|Hr';
  return `${btu.toLocaleString()} BTU|Hr`;
};

// Extract product model from WooCommerce meta data
const getProductModel = (product: any) => {
  const metaData = product?.metaData;
  if (!metaData) return null;
  
  const modelMeta = metaData.find((meta: any) => meta.key === 'product_model');
  return modelMeta?.value || null;
};

// Generate product URL helper
const { generateProductUrl } = useHelpers();

// Format price from raw value with Rs prefix
const formatPrice = (product: any) => {
  const rawPrice = product.rawSalePrice || product.rawRegularPrice;
  if (!rawPrice) return '';
  const num = parseFloat(rawPrice);
  return `Rs ${num.toLocaleString()}`;
};

// Format regular price specifically
const formatRegularPrice = (product: any) => {
  if (!product.rawRegularPrice) return '';
  const num = parseFloat(product.rawRegularPrice);
  return `Rs ${num.toLocaleString()}`;
};
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-75"
        @click="handleClose"
      >
        <div
          class="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-lg shadow-2xl overflow-hidden"
          @click.stop
        >
          <!-- Close button -->
          <button
            @click="handleClose"
            type="button"
            class="absolute top-4 right-4 z-10 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div class="overflow-y-auto max-h-[90vh]">
            <!-- Header -->
            <div class="bg-primary text-white p-6">
              <h2 class="text-2xl font-bold mb-2">Choose the Right Air Conditioner</h2>
              <p class="text-sm opacity-90">Calculate cooling capacity required for my room</p>
            </div>

            <!-- Step 1: Input Form -->
            <div v-if="step === 'input'" class="p-6">
              <form @submit.prevent="handleCalculate">
                <!-- Room Size Calculator -->
                <div class="mb-6">
                  <h3 class="text-lg font-semibold mb-4">What is your Room Size?</h3>
                  
                  <div class="grid grid-cols-3 gap-4 mb-4">
                    <!-- Length -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        L <span class="text-gray-400">[m]</span>
                      </label>
                      <input
                        v-model.number="dimensions.length"
                        type="number"
                        min="1"
                        step="0.1"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <!-- Width -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        W <span class="text-gray-400">[m]</span>
                      </label>
                      <input
                        v-model.number="dimensions.width"
                        type="number"
                        min="1"
                        step="0.1"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <!-- Height -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        H <span class="text-gray-400">[m]</span>
                      </label>
                      <input
                        v-model.number="dimensions.height"
                        type="number"
                        min="1"
                        step="0.1"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <!-- Cubic Meters Display -->
                  <div class="text-center text-sm text-gray-600 mb-4">
                    Room Volume: <span class="font-semibold text-primary">{{ cubicMeters }} m³</span>
                  </div>

                  <!-- Environmental Factors -->
                  <div class="space-y-3">
                    <label class="flex items-center gap-3 cursor-pointer">
                      <input
                        v-model="dimensions.facingSunset"
                        type="checkbox"
                        class="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary"
                      />
                      <span class="text-sm text-gray-700">Room facing sunset</span>
                    </label>

                    <label class="flex items-center gap-3 cursor-pointer">
                      <input
                        v-model="dimensions.ironRoof"
                        type="checkbox"
                        class="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary"
                      />
                      <span class="text-sm text-gray-700">Iron roof</span>
                    </label>
                  </div>
                </div>

                <!-- Disclaimer -->
                <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
                  <p class="text-xs text-gray-600">
                    For multi-storeys & apartments, we recommend a survey to assess site conditions and accessibility, to determine whether or not the installation of the Outdoor Unit is in compliance with syndic Terms of Reference [aka "Cahier des Charges"]                  </p>
                </div>

                <!-- Calculate Button -->
                <button
                  type="submit"
                  class="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
                >
                  Calculate Recommended Cooling Capacity
                </button>
              </form>
            </div>

            <!-- Step 2: Results -->
            <div v-else-if="step === 'results'" class="p-6">
              <!-- BTU Result -->
              <div class="bg-primary text-white rounded-lg p-6 mb-6 text-center">
                <p class="text-sm opacity-90 mb-2">Recommended Cooling Capacity</p>
                <p class="text-4xl font-bold mb-1">{{ formatBTU(recommendation.requiredBTU) }}</p>
                <p class="text-xs opacity-75">Based on {{ cubicMeters }} m³ room volume</p>
              </div>

              <!-- Loading State -->
              <div v-if="isLoadingProducts" class="text-center py-8">
                <LoadingIcon stroke="4" size="48" color="#000" />
                <p class="text-gray-600 mt-4">Finding perfect AC models for you...</p>
              </div>

              <!-- Recommended Products -->
              <div v-else>
                <div v-if="acCombination">
                  <!-- Single Unit Recommendation -->
                  <div v-if="acCombination.isSingleUnit">
                    <h3 class="text-lg font-semibold mb-4">
                      Recommended Models ({{ formatBTU(acCombination.units[0].btu) }}):
                    </h3>

                    <div class="space-y-3 mb-6">
                      <NuxtLink
                        v-for="product in acCombination.units[0].products"
                        :key="product.databaseId"
                        :to="generateProductUrl(product)"
                        class="block border border-gray-200 rounded-lg p-4 hover:border-primary hover:shadow-md transition-all duration-200"
                      >
                        <div class="flex items-center gap-4">
                          <!-- Product Image -->
                          <div class="w-20 h-20 flex-shrink-0">
                            <NuxtImg
                              v-if="product.image?.sourceUrl"
                              :src="product.image.sourceUrl"
                              :alt="product.name"
                              class="w-full h-full object-contain"
                              loading="lazy"
                            />
                          </div>

                          <!-- Product Info -->
                          <div class="flex-1 min-w-0">
                            <h4 class="font-semibold text-gray-900 mb-1 line-clamp-2">{{ product.name }}</h4>
                            <p v-if="getProductModel(product)" class="text-xs text-gray-500 uppercase font-bold mb-2">MODEL {{ getProductModel(product) }}</p>
                            <div class="flex items-center gap-2 flex-wrap">
                              <p 
                                class="text-lg font-bold" 
                                :class="product.salePrice ? 'text-primary' : 'text-gray-800'"
                              >{{ formatPrice(product) }}</p>
                              <span 
                                v-if="product.salePrice" 
                                class="text-xs font-semibold bg-primary text-white px-2 py-0.5 rounded"
                              >
                                Promo
                              </span>
                            </div>
                            <p 
                              v-if="product.salePrice && product.regularPrice" 
                              class="text-xs text-gray-500 line-through mt-1"
                            >{{ formatRegularPrice(product) }}</p>
                          </div>

                          <!-- Arrow -->
                          <div class="flex-shrink-0">
                            <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                            </svg>
                          </div>
                        </div>
                      </NuxtLink>
                    </div>
                  </div>

                  <!-- Multi-Unit Combination -->
                  <div v-else>
                    <h3 class="text-lg font-semibold mb-2">
                      Suggested Combination:
                    </h3>
                    <p class="text-sm text-gray-600 mb-4">
                      Your room requires multiple AC units for optimal cooling
                    </p>

                    <!-- BTU Category Groups -->
                    <div class="space-y-6 mb-6">
                      <div
                        v-for="(unit, unitIndex) in acCombination.units"
                        :key="unitIndex"
                        class="border border-gray-300 rounded-lg p-4 bg-gray-50"
                      >
                        <!-- Category Header -->
                        <div class="flex items-center gap-3 mb-4 pb-3 border-b border-gray-200">
                          <div class="flex-shrink-0 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg">
                            {{ unit.count }}×
                          </div>
                          <div>
                            <p class="font-bold text-gray-900">{{ formatBTU(unit.btu) }} Units</p>
                            <p class="text-sm text-gray-600">Choose {{ unit.count }} from options below</p>
                          </div>
                        </div>

                        <!-- Product Options -->
                        <div class="space-y-3">
                          <NuxtLink
                            v-for="product in unit.products"
                            :key="product.databaseId"
                            :to="generateProductUrl(product)"
                            class="block border border-gray-200 bg-white rounded-lg p-3 hover:border-primary hover:shadow-md transition-all duration-200"
                          >
                            <div class="flex items-center gap-3">
                              <!-- Product Image -->
                              <div class="w-16 h-16 flex-shrink-0">
                                <NuxtImg
                                  v-if="product.image?.sourceUrl"
                                  :src="product.image.sourceUrl"
                                  :alt="product.name"
                                  class="w-full h-full object-contain"
                                  loading="lazy"
                                />
                              </div>

                              <!-- Product Info -->
                              <div class="flex-1 min-w-0">
                                <h4 class="font-semibold text-gray-900 text-sm line-clamp-2">{{ product.name }}</h4>
                                <p v-if="getProductModel(product)" class="text-xs text-gray-500 uppercase font-bold">MODEL {{ getProductModel(product) }}</p>
                                <div class="flex items-center gap-2 flex-wrap mt-1">
                                  <p 
                                    class="text-sm font-bold" 
                                    :class="product.salePrice ? 'text-primary' : 'text-gray-800'"
                                  >{{ formatPrice(product) }}</p>
                                  <span 
                                    v-if="product.salePrice" 
                                    class="text-xs font-semibold bg-primary text-white px-1.5 py-0.5 rounded"
                                  >
                                    Promo
                                  </span>
                                </div>
                                <p 
                                  v-if="product.salePrice && product.regularPrice" 
                                  class="text-xs text-gray-500 line-through mt-0.5"
                                >{{ formatRegularPrice(product) }}</p>
                              </div>

                              <!-- Arrow -->
                              <div class="flex-shrink-0">
                                <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                                </svg>
                              </div>
                            </div>
                          </NuxtLink>
                        </div>
                      </div>
                    </div>

                    <!-- Total BTU Summary -->
                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div class="flex justify-between items-center">
                        <span class="font-semibold text-gray-700">Total:</span>
                        <span class="text-lg font-bold text-primary">{{ formatBTU(acCombination.totalBTU) }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div v-else class="text-center py-8 text-gray-600">
                  <p class="mb-2">Unable to find suitable AC combination</p>
                  <p class="text-sm">Please contact us for assistance with your specific requirements.</p>
                </div>

                <!-- Action Buttons -->
                <div class="flex gap-3">
                  <button
                    @click="handleReset"
                    type="button"
                    class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                  >
                    Calculate Again
                  </button>
                  <button
                    @click="handleClose"
                    type="button"
                    class="flex-1 bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.3s ease;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.9);
}
</style>

