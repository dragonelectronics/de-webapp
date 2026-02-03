<template>
  <div v-if="installationFee" class="mb-6">
    <div class="flex items-center gap-2 mb-4">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <h3 class="text-lg font-semibold"> Professional Installation Service by Dragon Electronics</h3>
    </div>
    <div class="p-4 border rounded-lg" style="background-color: #F5F5F5;">
      <div>
        <div class="flex items-center space-x-2 mb-2">
          <input
            id="include-installation"
            v-model="includeInstallation"
            type="checkbox"
            class="w-4 h-4 text-accent bg-gray-100 border-gray-300 rounded focus:ring-accent focus:ring-2"
          />
          <label for="include-installation" class="text-sm text-gray-900 cursor-pointer">
            Click to Include Installation
          </label>
        </div>
      </div>

      <div v-if="includeInstallation" class="space-y-4">
        <!-- Disclaimer -->
        <div class="text-center">
          <p class="text-xs text-gray-600">
            [Include Installation Materials | Exclude Electrical Power Installation & Core Drill]
          </p>
        </div>
        
        <div class="bg-white p-3 rounded border">
          <h4 class="font-medium mb-2">Installation Fee Breakdown:</h4>
          <div class="space-y-1 text-sm">
            <div class="flex justify-between">
              <span>Base installation fee [up to 3M Back to Back]:</span>
              <span>{{ formatPrice(installationFee.base_fee) }}</span>
            </div>
            <div v-if="additionalMeters > 0" class="flex justify-between">
              <span>Additional {{ additionalMeters }}m @ {{ formatPrice(installationFee.additional_cost) }}/m:</span>
              <span>{{ formatPrice(additionalCost) }}</span>
            </div>
            <div class="flex justify-between font-semibold pt-2 border-t">
              <span>Total Fee:</span>
              <span class="text-accent">{{ formatPrice(totalInstallationFee) }}</span>
            </div>
          </div>
        </div>
        <div>
          <div class="flex items-center space-x-2">
            <input
              id="cable-meters"
              v-model.number="additionalMeters"
              type="number"
              min="0"
              :max="maxAdditionalMeters"
              step="1"
              class="w-15 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
            />
            <span class="text-sm text-gray-600">
              additional meter
              <span v-if="installationFee?.max_installation_distance" class="text-xs text-gray-500">
                [max {{ maxAdditionalMeters }}M]
              </span>
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-1">
            Enter only additional meters required. 
            <span v-if="installationFee?.max_installation_distance" class="font-medium">
              Maximum total distance: {{ installationFee.max_installation_distance }}M
            </span>
          </p>
          <p v-if="additionalMeters > maxAdditionalMeters" class="text-xs text-red-600 mt-1 font-medium">
            ⚠ Maximum additional distance is {{ maxAdditionalMeters }}M
          </p>
        </div>

     
        
        <!-- Site Survey Contact Info -->
        <div class="mt-4 text-center text-sm text-gray-600">
          <p>If you prefer site survey, call 
            <a href="tel:52526721" class="font-semibold text-primary hover:text-primary-dark transition-colors">5252-6721</a> | 
            <a href="tel:52526712" class="font-semibold text-primary hover:text-primary-dark transition-colors">5252-6712</a> | 
            <a href="tel:52881888" class="font-semibold text-primary hover:text-primary-dark transition-colors">5288-1888</a>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface InstallationFee {
  base_fee: number;
  additional_cost: number;
  description?: string;
  max_installation_distance?: number; // Max installation distance in meters
}

interface Props {
  installationFee: InstallationFee | null;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'installation-changed': [fee: number, meters: number];
}>();

const includeInstallation = ref(false);
const additionalMeters = ref(0); // User inputs only additional meters beyond 3m

// Calculate max additional meters (subtracting the 3m base)
const maxAdditionalMeters = computed(() => {
  if (!props.installationFee?.max_installation_distance) return 15; // Default fallback
  return Math.max(0, props.installationFee.max_installation_distance - 3);
});

const additionalCost = computed(() => {
  if (!props.installationFee) return 0;
  return additionalMeters.value * props.installationFee.additional_cost;
});

const totalInstallationFee = computed(() => {
  if (!props.installationFee || !includeInstallation.value) return 0;
  return props.installationFee.base_fee + additionalCost.value;
});

const totalMeters = computed(() => {
  return 3 + additionalMeters.value; // Total meters including base 3m
});

// Format price using MUR currency
const formatPrice = (price: number) => {
  if (isNaN(price) || price === null || price === undefined) {
    return 'Rs 0';
  }
  return `Rs ${price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

// Watch for additionalMeters and cap it if it exceeds max
watch(additionalMeters, (newValue) => {
  if (newValue > maxAdditionalMeters.value) {
    additionalMeters.value = maxAdditionalMeters.value;
  }
  if (newValue < 0) {
    additionalMeters.value = 0;
  }
});

// Watch for changes and emit the event
watch([includeInstallation, totalInstallationFee, totalMeters], ([include, fee, meterCount]) => {
  emit('installation-changed', include ? fee : 0, include ? meterCount : 0);
}, { immediate: true });
</script>
