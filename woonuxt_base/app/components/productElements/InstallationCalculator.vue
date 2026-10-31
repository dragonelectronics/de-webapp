<template>
  <div v-if="installationFee" class="mb-6">
    <div class="flex items-center gap-2 mb-4">
      <svg class="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <h3 class="text-lg font-semibold"> Professional Installation Service by Dragon Electronics</h3>
    </div>
    <div class="p-4 border rounded-lg" style="background-color: #F5F5F5;">
      <a
        href="/docs/Installation%20Checklist%20-%20A4%20Colour.pdf"
        download="Air Conditioner Installation Checklist.pdf"
        class="mb-3 mx-auto flex w-full sm:w-auto items-center justify-center gap-2 px-4 py-2 text-sm font-bold text-center text-white bg-gray-900 rounded hover:bg-black transition-colors"
      >
        <span>Air Conditioner Installation Checklist</span>
        <span class="inline-flex shrink-0 items-center gap-1 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold leading-none tracking-wide text-white" aria-hidden="true">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          PDF
        </span>
      </a>
      <div>
        <div class="flex items-center space-x-2 mb-2">
          <input
            id="include-installation"
            v-model="includeInstallation"
            type="checkbox"
            class="w-4 h-4 text-accent bg-gray-100 border-gray-300 rounded focus:ring-accent focus:ring-2"
          />
          <label for="include-installation" class="text-sm text-gray-900 cursor-pointer">
            Click to Include Installation Fee
          </label>
        </div>
      </div>

      <div v-if="includeInstallation" class="space-y-4">
        <!-- Disclaimer -->
        <div class="text-center">
          <p class="text-xs text-gray-600">
            [<button 
              @click="showMaterialsModal = true" 
              class="text-primary hover:text-primary-dark underline font-medium transition-colors"
              type="button"
            >View Installation Materials</button> | Exclude Electrical Power Installation, Core Drill & Slab]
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
              <span>Additional {{ additionalMeters }}M @ {{ formatPrice(installationFee.additional_cost) }}/M:</span>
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

    <!-- Installation Materials Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showMaterialsModal"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          @click="showMaterialsModal = false"
        >
          <div
            class="relative max-w-4xl w-full bg-white rounded-lg shadow-2xl overflow-hidden"
            @click.stop
          >
            <!-- Close button -->
            <button
              @click="showMaterialsModal = false"
              class="absolute top-4 right-4 z-10 p-2 bg-white/90 hover:bg-white rounded-full shadow-lg transition-colors"
              type="button"
            >
              <Icon name="ion:close" size="24" class="text-gray-700" />
            </button>

            <!-- Modal content -->
            <div class="p-6">
              <h3 class="text-xl font-semibold mb-4 text-gray-900">Installation Materials</h3>
              <div class="overflow-auto max-h-[70vh]">
                <img
                  src="/images/productPage/ForAC/Installation Materials.png"
                  alt="Installation Materials"
                  class="w-full h-auto rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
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
const showMaterialsModal = ref(false);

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

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
