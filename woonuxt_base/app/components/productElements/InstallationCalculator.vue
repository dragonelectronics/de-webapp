<template>
  <div v-if="installationFee" class="mb-6">
    <h3 class="text-lg font-semibold mb-4">Installation Service</h3>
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
            Include Professional Installation
          </label>
        </div>
      </div>

      <div v-if="includeInstallation" class="space-y-4">
        <div>
          <div class="flex items-center space-x-2">
            <input
              id="cable-meters"
              v-model.number="additionalMeters"
              type="number"
              min="0"
              :max="maxAdditionalMeters"
              step="1"
              class="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
            />
            <span class="text-sm text-gray-600">
              additional meters
              <span v-if="installationFee?.max_installation_distance" class="text-xs text-gray-500">
                (max {{ maxAdditionalMeters }}m)
              </span>
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-1">
            First 3 meters included in base fee. Enter only additional meters required.
            <span v-if="installationFee?.max_installation_distance" class="font-medium">
              Maximum total distance: {{ installationFee.max_installation_distance }}m
            </span>
          </p>
          <p v-if="additionalMeters > maxAdditionalMeters" class="text-xs text-red-600 mt-1 font-medium">
            ⚠ Maximum additional distance is {{ maxAdditionalMeters }}m
          </p>
        </div>

        <div class="bg-white p-3 rounded border">
          <h4 class="font-medium mb-2">Installation Fee Breakdown:</h4>
          <div class="space-y-1 text-sm">
            <div class="flex justify-between">
              <span>Base installation fee:</span>
              <span>{{ formatPrice(installationFee.base_fee) }}</span>
            </div>
            <div v-if="additionalMeters > 0" class="flex justify-between">
              <span>Additional {{ additionalMeters }}m @ {{ formatPrice(installationFee.additional_cost) }}/m:</span>
              <span>{{ formatPrice(additionalCost) }}</span>
            </div>
            <div class="flex justify-between font-semibold pt-2 border-t">
              <span>Total Installation Fee:</span>
              <span class="text-accent">{{ formatPrice(totalInstallationFee) }}</span>
            </div>
          </div>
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
