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

// Store locations data (Dragon Electronics – 10 locations)
const stores = [
  {
    id: 1,
    name: "Bagatelle Mall",
    markerLabel: "Bagatelle Mall Shop",
    address: "Bagatelle Mall",
    phone: "+230 468-8928",
    whatsapp: "+230 5919-3085",
    mapUrl: "https://maps.google.com/?cid=4236127799569432368&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed",
    coordinates: [57.4960, -20.2248] as [number, number],
    imageUrl: "/images/storefronts/DB/DB.jpg",
    openingHours: [

          "Wed 16 – Thu 17 Dec: 09:30 – 23:00",
      "Fri 18 – Thu 24 Dec: 09:30 – Midnight",
      "Fri 25 Dec: 09:30 – 17:00",
      "Sat 26 Dec: 09:30 – Midnight",
      "Sun 27 – Wed 30 Dec: 09:30 – 23:00",
      "Thu 31 Dec: 09:30 – 17:00",

      // "Mon to Thu: 09:30 – 20:30",
      // "Fri & Sat: 09:30 – 22:00",
      // "Sun & Public Holidays: 09:30 – 17:00",

    ]
  },
  {
    id: 2,
    name: "Curepipe Arcade Salaffa",
    markerLabel: "Curepipe Shop",
    address: "Arcade Salaffa, Curepipe",
    phone: "+230 676-1302",
    whatsapp: "+230 5252-6711",
    mapUrl: "https://maps.google.com/?cid=737594575173818187&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed",
    coordinates: [57.5233, -20.3162] as [number, number],
    imageUrl: "/images/storefronts/DC/DC.jpg",
    openingHours: [
      // "Mon to Wed & Fri to Sat: 09:30 – 17:00",
      // "Thu: 09:30 – 13:00",
      // "Sun & Public Holidays: Closed"
            "Wed 16 Dec: 09:30 – 17:00",
      "Thu 17 Dec: 09:30 – 13:00",
      "Fri 18 – Sat 19 Dec: 09:30 – 17:00",
      "Sun 20 Dec: 09:30 – 13:00",
      "Mon 21 – Wed 23 Dec: 09:30 – 17:00",
      "Thu 24 Dec: 09:30 – 20:00",
      "Fri 25 Dec: 09:30 – 12:30",
      "Sat 26 Dec: 09:30 – 17:00",
      "Sun 27 Dec: 09:30 – 13:00",
      "Mon 28 – Wed 30 Dec: 09:30 – 17:00",
      "Thu 31 Dec: 09:30 – 14:00",
    ]
  },
  {
    id: 3,
    name: "Coeur de Ville Flacq",
    markerLabel: "Coeur de Ville Flacq Shop",
    address: "Coeur de Ville, Flacq",
    phone: "+230 413-0822",
    whatsapp: "+230 5943-9678",
    mapUrl: "https://maps.google.com/?cid=4503788630288412466&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed",
    coordinates: [57.7236, -20.1848] as [number, number],
    imageUrl: "/images/storefronts/DF/DF.jpg",
    openingHours: [
      // "Mon to Thu: 10:00 – 19:00",
      // "Fri to Sat: 10:00 – 20:00",
      // "Sun & Public Holidays: 10:00 – 14:00"

      "Wed 16 – Thu 17 Dec: 10:00 – 19:00",
      "Fri 18 – Sat 19 Dec: 10:00 – 21:00",
      "Sun 20 Dec: 10:00 – 19:00",
      "Mon 21 Dec: 10:00 – 21:30",
      "Tue 22 Dec: 10:00 – 22:00",
      "Wed 23 – Thu 24 Dec: 10:00 – 22:30",
      "Fri 25 Dec: 10:00 – 13:30",
      "Sat 26 Dec: 10:00 – 22:00",
      "Sun 27 Dec: 10:00 – 19:00",
      "Mon 28 – Tue 29 Dec: 10:00 – 22:00",
      "Wed 30 Dec: 10:00 – 22:30",
      "Thu 31 Dec: 10:00 – 17:00",
 
    ]
  },
  {
    id: 4,
    name: "Grand Baie La Croisette",
    markerLabel: "Grand Baie La Croisette Shop",
    address: "La Croisette, Grand Baie",
    phone: "+230 269-6180",
    whatsapp: "+230 5256-2818",
    mapUrl: "https://maps.google.com/?cid=6221938802532359996&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed",
    coordinates: [57.5792, -20.0222] as [number, number],
    imageUrl: "/images/storefronts/DG/DG.jpg",
    openingHours: [
      // "Mon to Thu: 09:30 – 19:30",
      // "Fri to Sat: 09:30 – 20:30",
      // "Sun & Public Holidays: 09:30 – 16:00"
      "Wed 16 – Thu 17 Dec: 09:30 – 19:30",
      "Fri 18 – Sat 19 Dec: 09:30 – 22:00",
      "Sun 20 Dec: 09:30 – 20:00",
      "Mon 21 – Wed 23 Dec: 09:30 – 22:00",
      "Thu 24 Dec: 09:30 – Midnight",
      "Fri 25 Dec: 09:30 – 16:00",
      "Sat 26 – Wed 30 Dec: 09:30 – 20:30",
      "Thu 31 Dec: 09:30 – 17:00",
    ]
  },
  {
    id: 5,
    name: "Phoenix Le Valentina",
    markerLabel: "Le Valentina Shop",
    address: "Le Valentina, Phoenix",
    phone: "+230 606-5609",
    whatsapp: "+230 5919-3163",
    mapUrl: "https://maps.google.com/?cid=16370522324637172789&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed",
    coordinates: [57.4908, -20.2941] as [number, number],
    imageUrl: "/images/storefronts/DV/DV.jpg",
    openingHours: [
      // "Mon to Thu: 09:30 – 20:00",
      // "Fri to Sat: 09:30 – 21:00",
      // "Sun & Public Holidays: 09:30 – 15:00"
      "Wed 16 – Thu 17 Dec: 09:30 – 20:00",
      "Fri 18 Dec: 09:30 – 21:00",
      "Sat 19 Dec: 09:30 – 23:00",
      "Sun 20 Dec: 09:30 – 19:00",
      "Mon 21 – Thu 24 Dec: 09:30 – 23:00",
      "Fri 25 Dec: 09:30 – 13:00",
      "Sat 26 Dec: 09:30 – 22:30",
      "Sun 27 Dec: 09:30 – 20:00",
      "Mon 28 – Wed 30 Dec: 09:30 – 22:30",
      "Thu 31 Dec: 09:30 – 17:00",
    ]
  },
  {
    id: 6,
    name: "Port Louis La Chaussée",
    markerLabel: "La Chaussée Shop",
    address: "La Chaussée, Port Louis",
    phone: "+230 212-1820",
    whatsapp: "+230 5252-6724",
    mapUrl: "https://maps.google.com/?cid=5597454597796503857&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed",
    coordinates: [57.5012, -20.1636] as [number, number],
    imageUrl: "/images/storefronts/DP/DP.jpg",
    openingHours: [
      // "Mon to Fri: 09:00 – 17:00",
      // "Sat: 09:00 – 14:00",
      // "Sun & Public Holidays: Closed"
      "Wed 16 – Fri 18 Dec: 09:00 – 17:00",
      "Sat 19 Dec: 09:00 – 14:00",
      "Sun 20 Dec: 09:00 – 13:00",
      "Mon 21 – Thu 24 Dec: 09:00 – 17:00",
      "Fri 25 Dec: Closed",
      "Sat 26 Dec: 09:00 – 14:00",
      "Sun 27 Dec: 09:00 – 13:00",
      "Mon 28 – Wed 30 Dec: 09:00 – 17:00",
      "Thu 31 Dec: 09:00 – 16:00",
    ]
  },
  {
    id: 7,
    name: "Rivière Noire Ruisseau Créole",
    markerLabel: "Ruisseau Créole Shop",
    address: "Ruisseau Créole, Rivière Noire",
    phone: "+230 484-0406",
    whatsapp: "+230 5862-7998",
    mapUrl: "https://maps.google.com/?cid=5865540276327401711&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed",
    coordinates: [57.3681, -20.3419] as [number, number],
    imageUrl: "/images/storefronts/DRC/DRC.jpg",
    openingHours: [
      // "Mon to Fri: 09:30 – 17:00",
      // "Sat: 09:00 – 17:00",
      // "Sun & Public Holidays: Closed"
      "Wed 16 – Fri 18 Dec: 09:30 – 17:00",
       "Sat 19 Dec: 09:00 – 17:00",
      "Sun 20 Dec: Closed",
      "Mon 21 – Thu 24 Dec: 09:30 – 17:00",
      "Fri 25 Dec: Closed",
      "Sat 26 Dec: 09:00 – 17:00",
      "Sun 27 Dec: Closed",
      "Mon 28 – Wed 30 Dec: 09:30 – 17:00",
      "Thu 31 Dec: 09:30 – 16:00",
    ]
  },
  // {
  //   id: 7,
  //   name: "Rivière Noire Ruisseau Créole",
  //   markerLabel: "Ruisseau Créole Shop",
  //   address: "Ruisseau Créole, Rivière Noire",
  //   phone: "+230 484-0406",
  //   whatsapp: "+230 5862-7998",
  //   mapUrl: "https://maps.google.com/?cid=5865540276327401711&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed",
  //   coordinates: [57.3681, -20.3419] as [number, number],
  //   imageUrl: "/images/storefronts/DRC/DRC.jpg",
  //   openingHours: [
  //     "Our shop is temporarily closed for renovation. Stay tuned for updates on our reopening date. We thank you for your understanding",
  //   ]
  // },
  {
    id: 8,
    name: "Roche Bois Shop",
    markerLabel: "Roche Bois Shop",
    address: "Dragon House, Pump Road, Roche Bois",
    phone: "+230 241-3127",
    whatsapp: "+230 5509-4094",
    mapUrl: "https://maps.google.com/?cid=14871269533085756616&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed",
    coordinates: [ 57.506350066708514, -20.15363501531366] as [number, number],
    imageUrl: "/images/storefronts/DH/DH.jpg",
    openingHours: [
      // "Mon to Fri: 08:15 – 16:45",
      // "Sat: 08:30 – 12:00",
      // "Sun & Public Holidays: Closed"
      "Wed 16 – Fri 18 Dec:  08:30 – 16:45",
      "Sat 19 Dec: 08:30 – 12:00",
      "Sun 20 Dec: Closed",
      "Mon 21 – Thu 24 Dec: 08:30 – 16:45",
      "Fri 25 Dec: Closed",
      "Sat 26 Dec: 08:30 – 12:00",
      "Sun 27 Dec: Closed",
      "Mon 28 – Wed 30 Dec: 08:30 – 16:45",
      "Thu 31 Dec: 08:30 – 12:00",
    ]
  },
  {
    id: 9,
    name: "Tribeca Mall",
    markerLabel: "Tribeca Mall Shop",
    address: "Tribeca Mall",
    phone: "+230 471-3049",
    whatsapp: "+230 5919-3295",
    mapUrl: "https://maps.google.com/?cid=11235405437059821535&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAEYASAB&hl=en&gl=MU&source=embed",
    coordinates: [57.4893, -20.2293] as [number, number],
    imageUrl: "/images/storefronts/DT/DT.jpg",
    openingHours: [
      //  "Mon to Thu: 09:30 – 20:30",
      //  "Fri to Sat: 09:30 – 22:00",
      //  "Sun & Public Holidays: 09:30 – 17:00",
      "Wed 16 – Thu 17 Dec: 09:30 – 23:00",
      "Fri 18 – Thu 24 Dec: 09:30 – Midnight",
      "Fri 25 Dec: 09:30 – 17:00",
      "Sat 26 Dec: 09:30 – Midnight",
      "Sun 27 – Wed 30 Dec: 09:30 – 23:00",
      "Thu 31 Dec: 09:30 – 17:00",
    ]
  }
]

interface Store {
  id: number
  name: string
  markerLabel: string
  address: string
  phone: string
  whatsapp: string
  mapUrl?: string
  /** Optional store photo; omit to use placeholder */
  imageUrl?: string
  coordinates: [number, number]
  openingHours: string[]
}

// Format phone for tel: and wa.me links (strip spaces/dashes)
const toTelNumber = (s: string) => s.replace(/\D/g, '')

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

        // Popup on icon: image + store details + phone/WhatsApp with icons
        const storeImage = store.imageUrl || '/images/store-placeholder.svg'
        const telNum = toTelNumber(store.phone)
        const waNum = toTelNumber(store.whatsapp)
        const phoneIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'
        const waIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>'
        const mapLink = store.mapUrl
          ? `<a href="${store.mapUrl}" target="_blank" rel="noopener noreferrer" class="mapbox-popup-directions">Directions</a>`
          : ''
        const hoursHtml = store.openingHours.length
          ? `<div class="mapbox-store-popup-hours">
              <span class="mapbox-store-popup-hours-label">Opening hours</span>
              <p class="mapbox-store-popup-hours-lines">${store.openingHours.join('<br />')}</p>
            </div>`
          : ''
        const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
          `<div class="mapbox-store-popup">
            <img src="${storeImage}" alt="" class="mapbox-store-popup-img" />
            <h3 class="mapbox-store-popup-name">${store.name}</h3>
            <p class="mapbox-store-popup-address">${store.address}</p>
            ${hoursHtml}
            <div class="mapbox-popup-contacts">
              <a href="tel:${telNum}" class="mapbox-popup-contact"><span class="mapbox-popup-icon">${phoneIcon}</span>${store.phone}</a>
              <a href="https://wa.me/${waNum}" target="_blank" rel="noopener noreferrer" class="mapbox-popup-contact"><span class="mapbox-popup-icon">${waIcon}</span>${store.whatsapp}</a>
            </div>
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
  max-width: 260px;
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
.mapbox-store-popup-hours {
  padding: 8px 12px 0;
}
.mapbox-store-popup-hours-label {
  display: block;
  font-size: 0.6875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: #374151;
  margin-bottom: 4px;
}
.mapbox-store-popup-hours-lines {
  font-size: 0.6875rem;
  line-height: 1.45;
  color: #4b5563;
  margin: 0;
}
.mapbox-popup-contacts {
  padding: 6px 12px 4px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.mapbox-popup-contact {
  font-size: 0.75rem;
  font-weight: 500;
  color: #c40653;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.mapbox-popup-contact:hover {
  text-decoration: underline;
}
.mapbox-popup-icon {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}
.mapbox-popup-icon svg {
  vertical-align: middle;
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
