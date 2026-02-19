<template>
  <div v-if="hasResources" class="mb-6">
    <div class="flex items-center gap-2 mb-4">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      <h3 class="text-lg font-semibold">Product Resources</h3>
    </div>
    <div class="space-y-3">
      <!-- Owner's Manual -->
      <a
        v-if="resources.ownerManual?.url"
        :href="resources.ownerManual.url"
        target="_blank"
        rel="noopener noreferrer"
        class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors group"
      >
        <div class="text-sm font-medium text-gray-900">Owner's Manual</div>
        <div class="flex-shrink-0">
          <svg class="w-5 h-5 text-gray-400 group-hover:text-accent transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </div>
      </a>

      <!-- Energy Certificate -->
      <button
        v-if="resources.energyCertificate?.url"
        @click="viewCertificate"
        type="button"
        class="w-full flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors group"
      >
        <div class="text-sm font-medium text-gray-900">Energy Efficiency Certificate</div>
        <div class="flex-shrink-0">
          <svg class="w-5 h-5 text-gray-400 group-hover:text-accent transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </div>
      </button>

      <!-- Energy Efficiency Label -->
      <button
        v-if="resources.energyEfficiencyLabel?.url"
        @click="viewLabel"
        type="button"
        class="w-full flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors group"
      >
        <div class="text-sm font-medium text-gray-900">Energy Efficiency Label</div>
        <div class="flex-shrink-0">
          <svg class="w-5 h-5 text-gray-400 group-hover:text-accent transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </div>
      </button>
    </div>

    <!-- Energy Certificate Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showCertificate"
          @click="closeCertificate"
          class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4"
        >
          <div
            @click.stop
            class="relative bg-white rounded-lg p-4 max-w-[95vw] max-h-[95vh] flex flex-col"
          >
            <button
              @click="closeCertificate"
              type="button"
              class="absolute top-2 right-2 z-10 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
            >
              <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img
              :src="resources.energyCertificate?.url"
              alt="Energy Certificate"
              class="max-w-full max-h-[85vh] object-contain"
            />
            <a
              :href="resources.energyCertificate?.url"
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

    <!-- Energy Efficiency Label Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showLabel"
          @click="closeLabel"
          class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4"
        >
          <div
            @click.stop
            class="relative bg-white rounded-lg p-4 max-w-[95vw] max-h-[95vh] flex flex-col"
          >
            <button
              @click="closeLabel"
              type="button"
              class="absolute top-2 right-2 z-10 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
            >
              <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img
              :src="resources.energyEfficiencyLabel?.url"
              alt="Energy Efficiency Label"
              class="max-w-full max-h-[85vh] object-contain"
            />
            <a
              :href="resources.energyEfficiencyLabel?.url"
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
interface ResourceDocument {
  url: string;
}

interface ProductResources {
  ownerManual?: ResourceDocument;
  energyCertificate?: ResourceDocument;
  energyEfficiencyLabel?: ResourceDocument;
}

interface Props {
  resources: ProductResources;
}

const props = defineProps<Props>();

const showCertificate = ref(false);
const showLabel = ref(false);

const hasResources = computed(() => {
  return !!(props.resources?.ownerManual?.url || props.resources?.energyCertificate?.url || props.resources?.energyEfficiencyLabel?.url);
});

const viewCertificate = () => {
  showCertificate.value = true;
};

const closeCertificate = () => {
  showCertificate.value = false;
};

const viewLabel = () => {
  showLabel.value = true;
};

const closeLabel = () => {
  showLabel.value = false;
};

// Close modals on escape key
onMounted(() => {
  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      closeCertificate();
      closeLabel();
    }
  };
  window.addEventListener('keydown', handleEscape);
  
  onUnmounted(() => {
    window.removeEventListener('keydown', handleEscape);
  });
});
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
</style>

