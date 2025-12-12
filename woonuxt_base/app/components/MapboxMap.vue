<template>
  <div :class="['relative overflow-hidden rounded-lg', className]">
    <div 
      ref="mapContainer" 
      :class="['absolute inset-0', { 'hidden': !isMapInitialized }]"
      style="width: 100%; height: 100%"
    />
    
    <!-- Token Input (shown only if token not in .env) -->
    <div 
      v-if="!isMapInitialized && showTokenInput" 
      class="bg-gray-100 rounded-lg w-full h-full flex items-center justify-center"
    >
      <div class="p-6 space-y-4 max-w-md w-full">
        <h3 class="text-lg font-semibold">Configure Map</h3>
        <p class="text-sm text-gray-500">
          Please enter your Mapbox public token to display the store locations map.
          You can get your token from 
          <a 
            href="https://mapbox.com/" 
            target="_blank" 
            rel="noopener noreferrer" 
            class="text-primary hover:underline"
          >
            mapbox.com
          </a>
        </p>
        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
        <div class="flex gap-2">
          <input
            type="text"
            v-model="mapboxToken"
            placeholder="Enter Mapbox public token..."
            class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
          />
          <button 
            @click="initializeMap" 
            :disabled="!mapboxToken.trim() || isLoading"
            class="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isLoading ? 'Loading...' : 'Load Map' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Loading state when token is from .env -->
    <div 
      v-if="!isMapInitialized && !showTokenInput && isLoading" 
      class="bg-gray-100 rounded-lg w-full h-full flex items-center justify-center"
    >
      <div class="text-center">
        <LoadingIcon size="48" />
        <p class="mt-4 text-sm text-gray-500">Loading map...</p>
      </div>
    </div>
    
    <!-- Selected Store Card -->
    <div 
      v-if="selectedStore" 
      class="absolute top-4 left-4 w-80 z-10 bg-white rounded-lg shadow-lg border"
    >
      <div class="p-4">
        <h3 class="font-semibold text-lg">{{ selectedStore.name }}</h3>
        <p class="text-sm text-gray-500 mt-1">{{ selectedStore.address }}</p>
        <p class="text-sm font-medium text-primary mt-2">{{ selectedStore.phone }}</p>
        <button 
          @click="selectedStore = null"
          class="mt-3 px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

interface Props {
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  className: ''
})

// Get Mapbox token from runtime config (from .env)
const runtimeConfig = useRuntimeConfig()
const envToken = runtimeConfig.public?.MAPBOX_TOKEN || ''

// Store locations data
const stores = [
  {
    id: 1,
    name: "LG Store Port Louis",
    address: "Caudan Waterfront, Port Louis",
    phone: "+230 211 8888",
    coordinates: [57.5012, -20.1609] as [number, number]
  },
  {
    id: 2,
    name: "LG Store Quatre Bornes",
    address: "Orchard Centre, Quatre Bornes",
    phone: "+230 424 7777",
    coordinates: [57.4794, -20.2658] as [number, number]
  },
  {
    id: 3,
    name: "LG Store Rose Hill",
    address: "Rose Hill Plaza, Rose Hill",
    phone: "+230 454 6666",
    coordinates: [57.4967, -20.2033] as [number, number]
  },
  {
    id: 4,
    name: "LG Store Curepipe",
    address: "Curepipe Market Fair, Curepipe",
    phone: "+230 676 5555",
    coordinates: [57.5167, -20.3167] as [number, number]
  },
  {
    id: 5,
    name: "LG Store Phoenix",
    address: "Phoenix Mall, Phoenix",
    phone: "+230 698 4444",
    coordinates: [57.4942, -20.2975] as [number, number]
  },
  {
    id: 6,
    name: "LG Store Grand Baie",
    address: "Grand Bay Plaza, Grand Baie",
    phone: "+230 263 3333",
    coordinates: [57.5831, -20.0106] as [number, number]
  },
  {
    id: 7,
    name: "LG Store Mahebourg",
    address: "Blue Bay Shopping Centre, Mahebourg",
    phone: "+230 631 2222",
    coordinates: [57.7000, -20.4081] as [number, number]
  },
  {
    id: 8,
    name: "LG Store Tamarin",
    address: "Tamarin Square, Tamarin",
    phone: "+230 483 1111",
    coordinates: [57.3694, -20.3256] as [number, number]
  },
  {
    id: 9,
    name: "LG Store Flacq",
    address: "Flacq Shopping Mall, Centre de Flacq",
    phone: "+230 413 9999",
    coordinates: [57.7167, -20.2000] as [number, number]
  }
]

interface Store {
  id: number
  name: string
  address: string
  phone: string
  coordinates: [number, number]
}

// Refs
const mapContainer = ref<HTMLDivElement | null>(null)
const map = ref<mapboxgl.Map | null>(null)
const mapboxToken = ref(envToken) // Initialize with token from .env if available
const isMapInitialized = ref(false)
const isLoading = ref(false)
const error = ref('')
const selectedStore = ref<Store | null>(null)
const showTokenInput = computed(() => !envToken || envToken.trim() === '') // Only show input if token not in .env

// Initialize map function
const initializeMap = () => {
  if (!mapContainer.value || !mapboxToken.value.trim()) return

  isLoading.value = true
  error.value = ''

  try {
    mapboxgl.accessToken = mapboxToken.value

    map.value = new mapboxgl.Map({
      container: mapContainer.value,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [57.5522, -20.2833], // Center of Mauritius
      zoom: 10,
      pitch: 0,
    })

    map.value.addControl(
      new mapboxgl.NavigationControl(),
      'top-right'
    )

    map.value.on('load', () => {
      isLoading.value = false
      isMapInitialized.value = true

      // Style attribution to be less prominent
      setTimeout(() => {
        const attributionControl = mapContainer.value?.querySelector('.mapboxgl-ctrl-attrib')
        if (attributionControl) {
          ;(attributionControl as HTMLElement).style.fontSize = '10px'
          ;(attributionControl as HTMLElement).style.opacity = '0.6'
          ;(attributionControl as HTMLElement).style.maxWidth = '200px'
        }
        map.value?.resize()
      }, 100)

      // Add store markers
      stores.forEach((store) => {
        // Create custom marker element with favicon icon
        const markerElement = document.createElement('div')
        markerElement.className = 'cursor-pointer'
        markerElement.style.width = '32px'
        markerElement.style.height = '32px'
        
        // Create image element for favicon
        const iconImg = document.createElement('img')
        iconImg.src = '/favicon/favicon-32x32.png'
        iconImg.alt = 'Store location'
        iconImg.style.width = '100%'
        iconImg.style.height = '100%'
        iconImg.style.objectFit = 'contain'
        iconImg.style.filter = 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
        
        markerElement.appendChild(iconImg)

        // Add marker to map
        const marker = new mapboxgl.Marker({
          element: markerElement,
          anchor: 'bottom'
        })
          .setLngLat(store.coordinates)
          .addTo(map.value!)

        // Add click event to marker
        markerElement.addEventListener('click', () => {
          selectedStore.value = store
          map.value?.flyTo({
            center: store.coordinates,
            zoom: 12,
            duration: 1000
          })
        })

        // Create popup
        const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
          `<div class="p-3">
            <h3 class="font-semibold text-sm">${store.name}</h3>
            <p class="text-xs text-gray-600 mt-1">${store.address}</p>
            <p class="text-xs text-primary font-medium mt-1">${store.phone}</p>
          </div>`
        )

        marker.setPopup(popup)
      })
    })

    map.value.on('error', (e) => {
      isLoading.value = false
      error.value = 'Invalid token. Please check your Mapbox token and try again.'
      console.error('Mapbox error:', e)
    })
  } catch (err) {
    isLoading.value = false
    error.value = 'Failed to initialize map. Please check your token.'
    console.error('Map initialization error:', err)
  }
}

// Auto-initialize map if token is available from .env
onMounted(() => {
  if (envToken && envToken.trim() && mapContainer.value) {
    // Small delay to ensure DOM is ready
    nextTick(() => {
      initializeMap()
    })
  } else if (process.dev) {
    console.warn('Mapbox token not found. Make sure MAPBOX_TOKEN is set in .env file and dev server is restarted.')
  }
})

// Cleanup on unmount
onUnmounted(() => {
  map.value?.remove()
})
</script>

<style scoped>
/* Marker styles */
.w-8 { width: 2rem; }
.h-8 { height: 2rem; }
.bg-primary { background-color: var(--color-primary, #c40653); }
.rounded-full { border-radius: 9999px; }
.border-4 { border-width: 4px; }
.border-white { border-color: #ffffff; }
.shadow-lg { box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
.cursor-pointer { cursor: pointer; }
.flex { display: flex; }
.items-center { align-items: center; }
.justify-center { justify-content: center; }
.text-white { color: #ffffff; }
.text-xs { font-size: 0.75rem; }
.font-bold { font-weight: 700; }
</style>

<style>
/* Mapbox popup close button styling - make it larger */
.mapboxgl-popup-close-button {
  width: 32px !important;
  height: 32px !important;
  font-size: 24px !important;
  line-height: 32px !important;
  padding: 0 !important;
  color: #333 !important;
  opacity: 0.8 !important;
  transition: opacity 0.2s ease !important;
}

.mapboxgl-popup-close-button:hover {
  opacity: 1 !important;
  background-color: rgba(0, 0, 0, 0.05) !important;
}

/* Mapbox attribution styling - make it less prominent */
.mapboxgl-ctrl-attrib {
  font-size: 10px !important;
  opacity: 0.6 !important;
  max-width: 200px !important;
  background-color: rgba(255, 255, 255, 0.8) !important;
}

.mapboxgl-ctrl-attrib a {
  color: #666 !important;
  text-decoration: none !important;
}

.mapboxgl-ctrl-attrib a:hover {
  color: #333 !important;
  text-decoration: underline !important;
}
</style>
