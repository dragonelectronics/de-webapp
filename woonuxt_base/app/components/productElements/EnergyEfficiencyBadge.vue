<script setup lang="ts">
interface Props {
  product: any;
}

const props = defineProps<Props>();
const showModal = ref(false);

// Extract energy efficiency rating from product metadata
const energyRating = computed(() => {
  const metaData = props.product?.metaData;
  if (!metaData) return null;
  
  const ratingMeta = metaData.find((meta: any) => meta.key === 'energy_efficiency_icon_copy');
  return ratingMeta?.value || null;
});

// Extract energy efficiency certificate URL
const certificateUrl = computed(() => {
  const metaData = props.product?.metaData;
  if (!metaData) {
    console.log('No metaData found');
    return null;
  }
  
  // Log all metadata keys to help debug
  console.log('Available metadata keys:', metaData.map((m: any) => m.key));
  
  const urlMeta = metaData.find((meta: any) => meta.key === 'EEI_image_url');
  const url = urlMeta?.value || null;
  
  console.log('EEI_image_url value:', url);
  return url;
});

// Map rating to icon filename
const iconPath = computed(() => {
  if (!energyRating.value) return null;
  
  const rating = energyRating.value.toUpperCase().trim();
  
  // Map ratings to filenames
  const iconMap: Record<string, string> = {
    'A': 'EnergyA.png',
    'AA': 'EnergyAA.png',
    'AAA': 'EnergyAAA.png',
    'A+': 'EnergyAp.png',
    'B': 'EnergyB.png',
    'C': 'EnergyC.png',
    'D': 'EnergyD.png',
    'E': 'EnergyE.png',
    'F': 'EnergyF.png',
    'G': 'EnergyG.png'
  };
  
  return iconMap[rating] || null;
});

const openCertificate = () => {
  if (certificateUrl.value) {
    showModal.value = true;
  } else {
    console.warn('No certificate URL available');
  }
};

const closeModal = () => {
  showModal.value = false;
};
</script>

<template>
  <div v-if="iconPath">
    <!-- Energy Badge - Clickable if certificate URL exists -->
    <div 
      class="absolute top-4 right-4 z-10 bg-white rounded-lg shadow-lg p-2 transition-transform hover:scale-105"
      :class="{ 'cursor-pointer': certificateUrl }"
      style="width: 20%;"
      @click="openCertificate"
    >
      <NuxtImg 
        :src="`/icons/energy-efficiency/${iconPath}`" 
        :alt="`Energy Efficiency Rating ${energyRating}`"
        loading="lazy"
      />
    </div>

    <!-- Modal for Certificate -->
    <Teleport to="body">
      <Transition name="modal">
        <div 
          v-if="showModal" 
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-75"
          @click="closeModal"
        >
          <div 
            class="relative max-w-4xl w-full bg-white rounded-lg shadow-2xl p-4"
            @click.stop
          >
            <!-- Close button -->
            <button 
              @click="closeModal"
              class="absolute top-2 right-2 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors"
              aria-label="Close"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <!-- Certificate Image -->
            <div class="flex items-center justify-center">
              <img 
                :src="certificateUrl" 
                alt="Energy Efficiency Certificate"
                class="max-w-full max-h-[85vh] object-contain rounded"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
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
</style>

