<template>
  <div>
    <!-- Installation Section (TV only) -->
    <div v-if="installationFee" class="mb-6">
      <div class="flex items-center gap-2 mb-4">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <h3 class="text-lg font-semibold">Professional Installation Service by Dragon Electronics</h3>
      </div>
      
      <div class="p-4 border rounded-lg" style="background-color: #F5F5F5;">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <input
              id="include-installation-flat"
              v-model="includeInstallation"
              type="checkbox"
              :disabled="isTVWithoutWallBracket"
              class="w-4 h-4 text-accent bg-gray-100 border-gray-300 rounded focus:ring-accent focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <label 
              for="include-installation-flat" 
              class="text-sm text-gray-900 cursor-pointer"
              :class="{ 'opacity-50': isTVWithoutWallBracket }"
            >
              Click to Include Installation Fee
            </label>
          </div>
          <span class="font-semibold text-accent">{{ formatPrice(installationFee.price) }}</span>
        </div>
        
        <!-- TV Wall Bracket Warning -->
        <p v-if="isTVWithoutWallBracket" class="text-xs text-orange-600 mt-2">
          ⚠ Please select a Wall Bracket accessory to enable installation service
        </p>
      </div>
    </div>

    <!-- Delivery Section -->
    <div v-if="deliveryOptions" class="mb-6">
      <div class="flex items-center gap-2 mb-4">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
        </svg>
        <h3 class="text-lg font-semibold">Delivery Options</h3>
      </div>
      
      <div class="p-4 border rounded-lg" style="background-color: #F5F5F5;">
        <h4 class="font-medium mb-3 text-sm">Select Delivery Floor <span class="text-xs text-gray-500">(MAX 2nd Floor)</span></h4>
        
        <div class="space-y-2">
          <!-- Ground Floor (Free) -->
          <label class="flex items-center justify-between p-3 rounded bg-white hover:bg-gray-50 cursor-pointer transition-colors">
            <div class="flex items-center space-x-3">
              <input
                v-model="selectedFloor"
                type="radio"
                name="delivery-floor"
                value="Ground Floor"
                class="w-4 h-4 text-accent focus:ring-accent focus:ring-2"
              />
              <span class="text-sm text-gray-900">Ground Floor</span>
            </div>
            <span class="text-sm font-semibold text-green-600">FREE</span>
          </label>

          <!-- 1st Floor -->
          <label 
            v-if="deliveryOptions.firstFloor"
            class="flex items-center justify-between p-3 rounded bg-white hover:bg-gray-50 cursor-pointer transition-colors"
          >
            <div class="flex items-center space-x-3">
              <input
                v-model="selectedFloor"
                type="radio"
                name="delivery-floor"
                value="1st Floor"
                class="w-4 h-4 text-accent focus:ring-accent focus:ring-2"
              />
              <span class="text-sm text-gray-900">1st Floor</span>
            </div>
            <span class="text-sm font-semibold text-accent">{{ formatPrice(deliveryOptions.firstFloor.price) }}</span>
          </label>

          <!-- 2nd Floor -->
          <label 
            v-if="deliveryOptions.secondFloor"
            class="flex items-center justify-between p-3 rounded bg-white hover:bg-gray-50 cursor-pointer transition-colors"
          >
            <div class="flex items-center space-x-3">
              <input
                v-model="selectedFloor"
                type="radio"
                name="delivery-floor"
                value="2nd Floor"
                class="w-4 h-4 text-accent focus:ring-accent focus:ring-2"
              />
              <span class="text-sm text-gray-900">2nd Floor</span>
            </div>
            <span class="text-sm font-semibold text-accent">{{ formatPrice(deliveryOptions.secondFloor.price) }}</span>
          </label>
        </div>

        <p class="text-xs text-gray-500 mt-3">
          * Above 2nd Floor please contact +230 5288-1888
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface InstallationFee {
  name: string;
  price: number;
  description?: string;
}

interface DeliveryOption {
  floor: string;
  price: number;
}

interface DeliveryOptions {
  firstFloor?: DeliveryOption;
  secondFloor?: DeliveryOption;
}

interface Props {
  installationFee?: InstallationFee | null;
  deliveryOptions?: DeliveryOptions | null;
  selectedAccessories?: any[]; // For TV wall bracket detection
  productCategory?: string; // Category slug for conditional logic
}

const props = withDefaults(defineProps<Props>(), {
  selectedAccessories: () => [],
  productCategory: ''
});

const emit = defineEmits<{
  'delivery-changed': [installationFee: number, installationName: string, deliveryFloor: string, deliveryFee: number];
}>();

const includeInstallation = ref(false);
const selectedFloor = ref<string>('Ground Floor'); // Default to ground floor

// Check if this is a TV product
const isTVProduct = computed(() => {
  return props.productCategory === 'tv' || props.productCategory === 'television';
});

// Check if wall bracket is selected (using regex for flexibility)
const hasWallBracketSelected = computed(() => {
  if (!props.selectedAccessories || props.selectedAccessories.length === 0) return false;
  
  const wallBracketPattern = /wall\s*(bracket|mount|mounting)/i;
  return props.selectedAccessories.some(acc => 
    wallBracketPattern.test(acc.name)
  );
});

// For TV products, installation should only be available if wall bracket is selected
const isTVWithoutWallBracket = computed(() => {
  return isTVProduct.value && !hasWallBracketSelected.value;
});

// Disable installation checkbox if it's a TV without wall bracket
watch(isTVWithoutWallBracket, (isDisabled) => {
  if (isDisabled && includeInstallation.value) {
    includeInstallation.value = false;
  }
});

// No longer needed - we show sections independently

// Calculate installation fee
const installationFeeAmount = computed(() => {
  if (!includeInstallation.value || !props.installationFee) return 0;
  return props.installationFee.price;
});

// Calculate delivery fee
const deliveryFeeAmount = computed(() => {
  if (selectedFloor.value === 'Ground Floor') return 0;
  
  if (selectedFloor.value === '1st Floor' && props.deliveryOptions?.firstFloor) {
    return props.deliveryOptions.firstFloor.price;
  }
  
  if (selectedFloor.value === '2nd Floor' && props.deliveryOptions?.secondFloor) {
    return props.deliveryOptions.secondFloor.price;
  }
  
  return 0;
});

// Total fee
const totalFee = computed(() => {
  return installationFeeAmount.value + deliveryFeeAmount.value;
});

// Format price using MUR currency
const formatPrice = (price: number) => {
  if (isNaN(price) || price === null || price === undefined) {
    return 'Rs 0';
  }
  return `Rs ${price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

// Watch for changes and emit the event
watch([includeInstallation, installationFeeAmount, selectedFloor, deliveryFeeAmount], 
  ([include, installFee, floor, delivFee]) => {
    const installationName = include && props.installationFee 
      ? props.installationFee.name 
      : '';
    
    emit('delivery-changed', 
      include ? installFee : 0, 
      installationName,
      floor,
      delivFee
    );
  }, 
  { immediate: true }
);
</script>

<style scoped>
/* Remove default radio button styling */
input[type="radio"] {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  width: 1rem;
  height: 1rem;
  border: 2px solid #d1d5db;
  border-radius: 50%;
  outline: none;
  cursor: pointer;
  position: relative;
  background-color: white;
  flex-shrink: 0;
}

input[type="radio"]:checked {
  border-color: var(--color-accent, #ef4444);
  background-color: white;
}

input[type="radio"]:checked::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background-color: var(--color-accent, #ef4444);
}

input[type="radio"]:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

input[type="radio"]:hover {
  border-color: var(--color-accent, #ef4444);
}

/* Override global CSS rule that adds outline to checked radio labels */
input[type="radio"]:checked ~ span {
  outline: none !important;
  outline-style: none !important;
  outline-width: 0 !important;
  outline-color: transparent !important;
}
</style>
