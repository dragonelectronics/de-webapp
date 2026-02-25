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

// Store locations data (Dragon Electronics – 9 shops, no Mahebourg)
const stores = [
  {
    id: 1,
    name: "Bagatelle Mall",
    markerLabel: "Bagatelle Mall Shop",
    address: "Bagatelle Mall, Moka",
    phone: "+230 468-8928",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Bagatelle+Mall+Mauritius",
    coordinates: [57.4960, -20.2248] as [number, number]
  },
  {
    id: 2,
    name: "Curepipe Arcade Salaffa",
    markerLabel: "Curepipe Shop",
    address: "Arcade Salaffa, Curepipe",
    phone: "+230 676-1302",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Curepipe+Arcade+Salaffa+Mauritius",
    coordinates: [57.5233, -20.3162] as [number, number]
  },
  {
    id: 3,
    name: "Coeur de Ville Flacq",
    markerLabel: "Coeur de Ville Flacq Shop",
    address: "Coeur de Ville, Flacq",
    phone: "+230 413-0822",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Coeur+de+Ville+Flacq+Mauritius",
    coordinates: [57.7236, -20.1848] as [number, number]
  },
  {
    id: 4,
    name: "Grand Baie La Croisette",
    markerLabel: "Grand Baie La Croisette Shop",
    address: "La Croisette, Grand Baie",
    phone: "+230 269-6180",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Grand+Baie+La+Croisette+Mauritius",
    coordinates: [57.5792, -20.0222] as [number, number]
  },
  {
    id: 5,
    name: "Phoenix Le Valentina",
    markerLabel: "Le Valentina Shop",
    address: "Le Valentina, Phoenix",
    phone: "+230 606-5609",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Le+Valentina+Phoenix+Mauritius",
    coordinates: [57.4908, -20.2941] as [number, number]
  },
  {
    id: 6,
    name: "Port Louis La Chaussée",
    markerLabel: "La Chaussée Shop",
    address: "La Chaussée, Port Louis",
    phone: "+230 212-1820",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=La+Chaussee+Port+Louis+Mauritius",
    coordinates: [57.5012, -20.1636] as [number, number]
  },
  {
    id: 7,
    name: "Rivière Noire Ruisseau Créole",
    markerLabel: "Ruisseau Créole Shop",
    address: "Ruisseau Créole, Rivière Noire",
    phone: "+230 484-0406",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Ruisseau+Creole+Riviere+Noire+Mauritius",
    coordinates: [57.3681, -20.3419] as [number, number]
  },
  {
    id: 8,
    name: "Roche Bois",
    markerLabel: "Roche Bois Shop",
    address: "Dragon House, Pump Road, Roche Bois",
    phone: "+230 241-3127",
    mapUrl: "https://maps.app.goo.gl/FA47qg9sPMsQzNbX7",
    coordinates: [57.5017, -20.1438] as [number, number]
  },
  {
    id: 9,
    name: "Tribeca Mall",
    markerLabel: "Trianon Tribeca Mall Shop",
    address: "Trianon Tribeca Mall, Moka",
    phone: "+230 471-3049",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Tribeca+Mall+Trianon+Mauritius",
    coordinates: [57.4893, -20.2293] as [number, number]
  }
]

interface Store {
  id: number
  name: string
  markerLabel: string
  address: string
  phone: string
  mapUrl?: string
  /** Optional store photo; omit to use placeholder */
  imageUrl?: string
  coordinates: [number, number]
}

// Refs
const mapContainer = ref<HTMLDivElement | null>(null)
const map = ref<mapboxgl.Map | null>(null)
const mapboxToken = ref(envToken) // Initialize with token from .env if available
const isMapInitialized = ref(false)
const isLoading = ref(false)
const error = ref('')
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
        const markerElement = document.createElement('div')
        markerElement.className = 'cursor-pointer'
        markerElement.style.display = 'flex'
        markerElement.style.alignItems = 'center'
        markerElement.style.gap = '4px'
        markerElement.style.whiteSpace = 'nowrap'

        const iconImg = document.createElement('img')
        iconImg.src = '/favicon/favicon-32x32.png'
        iconImg.alt = 'Store location'
        iconImg.style.width = '32px'
        iconImg.style.height = '32px'
        iconImg.style.objectFit = 'contain'
        iconImg.style.filter = 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'

        const label = document.createElement('span')
        label.textContent = store.markerLabel
        label.style.fontSize = '11px'
        label.style.fontWeight = '600'
        label.style.color = '#b5005a'
        label.style.textShadow = '0 1px 2px rgba(255,255,255,0.8)'

        markerElement.appendChild(iconImg)
        markerElement.appendChild(label)

        // Add marker to map
        const marker = new mapboxgl.Marker({
          element: markerElement,
          anchor: 'bottom'
        })
          .setLngLat(store.coordinates)
          .addTo(map.value!)

        // Click: only flyTo; popup shows on marker (no left box, same on mobile)
        markerElement.addEventListener('click', () => {
          map.value?.flyTo({
            center: store.coordinates,
            zoom: 12,
            duration: 1000
          })
        })

        // Popup on icon: placeholder image + store details
        const storeImage = store.imageUrl || '/images/store-placeholder.svg'
        const mapLink = store.mapUrl
          ? `<a href="${store.mapUrl}" target="_blank" rel="noopener noreferrer" class="mapbox-popup-directions">Directions</a>`
          : ''
        const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
          `<div class="mapbox-store-popup">
            <img src="${storeImage}" alt="" class="mapbox-store-popup-img" />
            <h3 class="mapbox-store-popup-name">${store.name}</h3>
            <p class="mapbox-store-popup-address">${store.address}</p>
            <p class="mapbox-store-popup-phone">${store.phone}</p>
            ${mapLink}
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

/* Store popup content (on icon): image + details */
.mapbox-store-popup {
  padding: 0;
  min-width: 200px;
  max-width: 240px;
}
.mapbox-store-popup-img {
  width: 100%;
  height: 100px;
  object-fit: cover;
  display: block;
  border-radius: 6px 6px 0 0;
  background: #f3f4f6;
}
.mapbox-store-popup-name {
  font-size: 0.875rem;
  font-weight: 600;
  margin: 0;
  padding: 10px 12px 2px;
}
.mapbox-store-popup-address {
  font-size: 0.75rem;
  color: #6b7280;
  margin: 0;
  padding: 0 12px;
}
.mapbox-store-popup-phone {
  font-size: 0.75rem;
  color: #c40653;
  font-weight: 500;
  margin: 0;
  padding: 2px 12px 6px;
}
.mapbox-popup-directions {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 500;
  color: #c40653;
  padding: 0 12px 10px;
  text-decoration: none;
}
.mapbox-popup-directions:hover {
  text-decoration: underline;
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
