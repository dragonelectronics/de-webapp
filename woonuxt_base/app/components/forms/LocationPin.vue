<script setup lang="ts">
const props = defineProps({
  modelValue: { type: String, default: '' },
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

type Status = 'idle' | 'loading' | 'success' | 'error' | 'denied'

const status = ref<Status>('idle')
const errorMessage = ref('')
const mapUrl = computed(() => props.modelValue)

const getLocation = () => {
  if (!navigator.geolocation) {
    status.value = 'error'
    errorMessage.value = 'Geolocation is not supported by your browser.'
    return
  }

  status.value = 'loading'

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords
      const url = `https://maps.google.com/?q=${latitude},${longitude}`
      emit('update:modelValue', url)
      status.value = 'success'
    },
    (error) => {
      if (error.code === error.PERMISSION_DENIED) {
        status.value = 'denied'
        errorMessage.value = 'Location access was denied. Please allow it in your browser settings.'
      } else {
        status.value = 'error'
        errorMessage.value = 'Unable to retrieve your location. Please try again.'
      }
    },
    { enableHighAccuracy: true, timeout: 10000 }
  )
}

const clear = () => {
  emit('update:modelValue', '')
  status.value = 'idle'
  errorMessage.value = ''
}
</script>

<template>
  <div>
    <label class="block text-sm font-medium mb-1">
      Pinned Location
      <span class="text-gray-400 font-normal">(optional)</span>
    </label>

    <div v-if="status !== 'success'" class="flex items-center gap-2">
      <button
        type="button"
        :disabled="status === 'loading'"
        class="flex items-center gap-2 px-3 py-2 text-sm font-medium border border-gray-300 rounded-md bg-white hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        @click="getLocation"
      >
        <LoadingIcon v-if="status === 'loading'" size="16" />
        <Icon v-else name="ion:location-outline" class="w-4 h-4 text-primary" />
        <span>{{ status === 'loading' ? 'Getting location...' : 'Use My Location' }}</span>
      </button>
    </div>

    <div v-else class="flex items-center gap-2 px-3 py-2 border border-green-300 bg-green-50 rounded-md">
      <Icon name="ion:checkmark-circle" class="w-4 h-4 text-green-600 flex-shrink-0" />
      <span class="text-sm text-green-700 flex-1">Location captured</span>
      <a
        :href="mapUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="text-sm text-primary hover:underline font-medium"
      >
        Verify on map
      </a>
      <button
        type="button"
        class="text-gray-400 hover:text-gray-600 transition-colors ml-1"
        title="Clear location"
        @click="clear"
      >
        <Icon name="ion:close" class="w-4 h-4" />
      </button>
    </div>

    <p v-if="status === 'denied' || status === 'error'" class="mt-1 text-xs text-red-500">
      {{ errorMessage }}
    </p>
  </div>
</template>
