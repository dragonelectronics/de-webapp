<template>
  <div>
    <!-- Professional Installation (Kitchen Hood, Refrigerator, Washing Machine - flat fee) -->
    <div v-if="installationFee" class="mb-6">
      <div class="flex items-center gap-2 mb-4">
        <svg class="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              class="w-4 h-4 text-accent bg-gray-100 border-gray-300 rounded focus:ring-accent focus:ring-2"
            />
            <label for="include-installation-flat" class="text-sm text-gray-900 cursor-pointer">
              Click to Include Installation Fee
            </label>
          </div>
          <span class="font-semibold text-accent">{{ formatPrice(installationFee.price) }}</span>
        </div>
      </div>
    </div>

    <!-- Delivery Section -->
    <div v-if="deliveryOptions" class="mb-6">
      <div class="flex items-center gap-2 mb-4">
        <svg class="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
        </svg>
        <h3 class="text-lg font-semibold">Delivery</h3>
      </div>
    
    <div class="p-4 border rounded-lg" style="background-color: #F5F5F5;">
      <!-- Measure-first callout — high visibility so shoppers check fit before buying -->
      <div class="mb-3 px-3 py-2.5 bg-accent text-white text-center rounded">
        <p class="text-sm sm:text-base font-bold uppercase tracking-wide">First measure, then Buy</p>
      </div>

      <button
        v-if="deliveryChecklist?.url"
        type="button"
        class="mb-3 mx-auto flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded hover:bg-black transition-colors"
        @click="showChecklist = true"
      >
        <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
        Delivery Access Checklist
      </button>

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
          <span class="text-sm font-semibold text-green-600">Free Delivery</span>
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
            <span class="text-sm text-gray-900">1st Floor | Basement</span>
          </div>
          <span class="text-sm font-semibold" :class="deliveryOptions.firstFloor.price === 0 ? 'text-green-600' : 'text-accent'">
            {{ deliveryOptions.firstFloor.price === 0 ? 'Free Delivery' : formatPrice(deliveryOptions.firstFloor.price) }}{{ isSpecialisedDeliveryFee(deliveryOptions.firstFloor.price) ? '*' : '' }}
          </span>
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
          <span class="text-sm font-semibold" :class="deliveryOptions.secondFloor.price === 0 ? 'text-green-600' : 'text-accent'">
            {{ deliveryOptions.secondFloor.price === 0 ? 'Free Delivery' : formatPrice(deliveryOptions.secondFloor.price) }}{{ isSpecialisedDeliveryFee(deliveryOptions.secondFloor.price) ? '*' : '' }}
          </span>
        </label>
      </div>

      <p
        v-if="showSpecialisedDeliveryDisclaimer"
        class="mt-3 p-3 text-xs text-gray-600 bg-white rounded border border-gray-200 flex gap-1"
      >
        <span aria-hidden="true">*</span>
        <span>To ensure safe and proper handling, your delivery will be managed by a dedicated team of 3 to 4 handlers.</span>
      </p>

      <p class="text-xs text-gray-500 mt-3">
      Above {{ aboveFloorLabel }}, please contact +230 5288-1888
      </p>
      <p class="text-xs text-gray-500 mt-2">
        <NuxtLink to="/terms-and-conditions#cancellation-refund-exchange" class="underline hover:text-primary">Cancellation of Order Policy | Refund Policy | Exchange Policy</NuxtLink>
      </p>
     
    </div>
    </div>

    <!-- Delivery Checklist Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showChecklist && deliveryChecklist?.url"
          class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4"
          @click="showChecklist = false"
        >
          <div
            class="relative bg-white rounded-lg p-4 max-w-[95vw] max-h-[95vh] flex flex-col"
            @click.stop
          >
            <button
              type="button"
              class="absolute top-2 right-2 z-10 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
              @click="showChecklist = false"
            >
              <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img
              :src="deliveryChecklist.url"
              :alt="deliveryChecklist.title || 'Delivery Checklist'"
              class="max-w-full max-h-[85vh] object-contain"
            />
            <a
              :href="deliveryChecklist.url"
              download
              class="absolute bottom-4 right-4 p-2 bg-accent text-white rounded-full shadow-lg hover:bg-accent-dark transition-colors"
              title="Download"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </a>
          </div>
        </div>
      </Transition>
    </Teleport>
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

interface DeliveryChecklist {
  url: string;
  title?: string;
}

interface Props {
  installationFee?: InstallationFee | null;
  deliveryOptions?: DeliveryOptions | null;
  deliveryChecklist?: DeliveryChecklist | null;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'delivery-changed': [installationFee: number, installationName: string, deliveryFloor: string, deliveryFee: number];
}>();

const includeInstallation = ref(false);
const selectedFloor = ref<string>('Ground Floor');
const showChecklist = ref(false);

const SPECIALISED_DELIVERY_FEE = 4000;

const isSpecialisedDeliveryFee = (price: number) => price === SPECIALISED_DELIVERY_FEE;

onMounted(() => {
  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape') showChecklist.value = false;
  };
  window.addEventListener('keydown', handleEscape);
  onUnmounted(() => {
    window.removeEventListener('keydown', handleEscape);
  });
});

const aboveFloorLabel = computed(() => {
  const hasUpperFloors = !!(props.deliveryOptions?.firstFloor || props.deliveryOptions?.secondFloor);
  return hasUpperFloors ? '2nd Floor' : 'Ground Floor';
});

const installationFeeAmount = computed(() => {
  if (!includeInstallation.value || !props.installationFee) return 0;
  return props.installationFee.price;
});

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

const showSpecialisedDeliveryDisclaimer = computed(() => {
  return deliveryFeeAmount.value === SPECIALISED_DELIVERY_FEE;
});

const formatPrice = (price: number) => {
  if (isNaN(price) || price === null || price === undefined) {
    return 'Rs 0';
  }
  return `Rs ${price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

watch([includeInstallation, installationFeeAmount, selectedFloor, deliveryFeeAmount], ([include, installFee, floor, delivFee]) => {
  const installationName = include && props.installationFee ? props.installationFee.name : '';
  emit('delivery-changed', include ? (installFee as number) : 0, installationName, floor as string, delivFee as number);
}, { immediate: true });
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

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
