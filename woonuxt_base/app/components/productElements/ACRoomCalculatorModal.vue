<script setup lang="ts">
import type { RoomDimensions } from '~/composables/useACCalculator';

interface PlaceSuggestion {
  id: string;
  label: string;
  lng: number;
  lat: number;
}

const props = defineProps({
  modelOpen: { type: Boolean, default: false },
  currentProduct: { type: Object as PropType<any>, default: null }
});

const emit = defineEmits(['close']);

const { calculateBTU, findBestACCombination } = useACCalculator();
const { isAirConditioner } = useProductExtensions();

type DimensionUnit = 'm' | 'ft';

const FT_TO_M = 0.3048;
const M3_TO_FT3 = 1 / (FT_TO_M ** 3);
const DEFAULT_DIMENSIONS = {
  length: 10,
  width: 10,
  height: 2.8
};

interface ACCalculatorSession {
  step: 'input' | 'results';
  unit: DimensionUnit;
  dimensions: RoomDimensions;
  addressQuery: string;
  selectedAddress: string;
  locationSource: 'gps' | 'town' | null;
  locationReadyLabel: string;
  resolvedRegion: string;
  resolvedCoeff: number | null;
  showTownFallback: boolean;
  recommendation: any;
  acCombination: any;
}

// Persisted across modal close / remount / "Calculate Again"
const session = useState<ACCalculatorSession>('ac-calculator-session', () => ({
  step: 'input',
  unit: 'm',
  dimensions: {
    length: DEFAULT_DIMENSIONS.length,
    width: DEFAULT_DIMENSIONS.width,
    height: DEFAULT_DIMENSIONS.height,
    facingSunset: false,
    ironRoof: false,
    elevationMeters: null
  },
  addressQuery: '',
  selectedAddress: '',
  locationSource: null,
  locationReadyLabel: '',
  resolvedRegion: '',
  resolvedCoeff: null,
  showTownFallback: false,
  recommendation: null,
  acCombination: null
}));

// Always read/write through session.value so remounts share one store
const step = computed({
  get: () => session.value.step,
  set: (v) => { session.value.step = v; }
});
const unit = computed({
  get: () => session.value.unit,
  set: (v) => { session.value.unit = v; }
});
const dimensions = computed(() => session.value.dimensions);
const addressQuery = computed({
  get: () => session.value.addressQuery,
  set: (v) => { session.value.addressQuery = v; }
});
const selectedAddress = computed({
  get: () => session.value.selectedAddress,
  set: (v) => { session.value.selectedAddress = v; }
});
const locationSource = computed({
  get: () => session.value.locationSource,
  set: (v) => { session.value.locationSource = v; }
});
const locationReadyLabel = computed({
  get: () => session.value.locationReadyLabel,
  set: (v) => { session.value.locationReadyLabel = v; }
});
const resolvedRegion = computed({
  get: () => session.value.resolvedRegion,
  set: (v) => { session.value.resolvedRegion = v; }
});
const resolvedCoeff = computed({
  get: () => session.value.resolvedCoeff,
  set: (v) => { session.value.resolvedCoeff = v; }
});
const showTownFallback = computed({
  get: () => session.value.showTownFallback,
  set: (v) => { session.value.showTownFallback = v; }
});
const recommendation = computed({
  get: () => session.value.recommendation,
  set: (v) => { session.value.recommendation = v; }
});
const acCombination = computed({
  get: () => session.value.acCombination,
  set: (v) => { session.value.acCombination = v; }
});

// Ephemeral UI state (not persisted)
const placeSuggestions = ref<PlaceSuggestion[]>([]);
const showSuggestions = ref(false);
const isSearchingPlaces = ref(false);
const isResolvingElevation = ref(false);
const isRequestingGps = ref(false);
const locationError = ref('');
let placesDebounceTimer: ReturnType<typeof setTimeout> | null = null;
const isLoadingProducts = ref(false);

const unitLabel = computed(() => (unit.value === 'ft' ? 'ft' : 'm'));
const volumeUnitLabel = computed(() => (unit.value === 'ft' ? 'ft³' : 'm³'));

const toMeters = (value: number, from: DimensionUnit): number => {
  return from === 'ft' ? value * FT_TO_M : value;
};

const fromMeters = (value: number, to: DimensionUnit): number => {
  return to === 'ft' ? value / FT_TO_M : value;
};

const roundForUnit = (value: number, target: DimensionUnit): number => {
  if (target === 'ft') return Math.round(value * 10) / 10;
  return Math.round(value * 100) / 100;
};

const dimensionsInMeters = computed(() => ({
  length: toMeters(dimensions.value.length, unit.value),
  width: toMeters(dimensions.value.width, unit.value),
  height: toMeters(dimensions.value.height, unit.value)
}));

const roomVolume = computed(() => {
  const { length, width, height } = dimensionsInMeters.value;
  const cubicMeters = length * width * height;
  if (unit.value === 'ft') {
    return (cubicMeters * M3_TO_FT3).toFixed(1);
  }
  return cubicMeters.toFixed(1);
});

const canCalculate = computed(() => {
  return (
    dimensions.value.elevationMeters !== null &&
    !isResolvingElevation.value &&
    !isRequestingGps.value &&
    !locationError.value
  );
});

const setUnit = (next: DimensionUnit) => {
  if (next === unit.value) return;

  const lengthM = toMeters(dimensions.value.length, unit.value);
  const widthM = toMeters(dimensions.value.width, unit.value);
  const heightM = toMeters(dimensions.value.height, unit.value);

  dimensions.value.length = roundForUnit(fromMeters(lengthM, next), next);
  dimensions.value.width = roundForUnit(fromMeters(widthM, next), next);
  dimensions.value.height = roundForUnit(fromMeters(heightM, next), next);
  unit.value = next;
};

const clearLocation = () => {
  dimensions.value.elevationMeters = null;
  selectedAddress.value = '';
  locationSource.value = null;
  locationReadyLabel.value = '';
  resolvedRegion.value = '';
  resolvedCoeff.value = null;
  locationError.value = '';
};

const resolveElevation = async (lat: number, lng: number, label: string, source: 'gps' | 'town') => {
  isResolvingElevation.value = true;
  locationError.value = '';
  dimensions.value.elevationMeters = null;
  resolvedRegion.value = '';
  resolvedCoeff.value = null;

  try {
    const data = await $fetch<{
      elevationMeters: number;
      coeff: number;
      region: string;
    }>('/api/ac-calculator/elevation', {
      query: { lat, lng }
    });

    console.log('[AC Calculator] elevation', {
      address: label,
      source,
      lat,
      lng,
      elevationMeters: data.elevationMeters,
      coeff: data.coeff,
      region: data.region
    });

    dimensions.value.elevationMeters = data.elevationMeters;
    resolvedRegion.value = data.region;
    resolvedCoeff.value = data.coeff;
    selectedAddress.value = label;
    locationSource.value = source;
    locationReadyLabel.value = label;
    addressQuery.value = source === 'town' ? label : '';
  } catch (error) {
    console.error('Elevation resolve failed:', error);
    locationError.value = 'Could not resolve elevation for this location. Please try again.';
    clearLocation();
  } finally {
    isResolvingElevation.value = false;
  }
};

const useMyLocation = () => {
  if (!import.meta.client || !navigator.geolocation) {
    locationError.value = 'Location is not supported on this device. Please select a town instead.';
    showTownFallback.value = true;
    return;
  }

  clearLocation();
  isRequestingGps.value = true;
  locationError.value = '';

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      let label = 'Current location';

      try {
        const reverse = await $fetch<{ label: string }>('/api/ac-calculator/reverse', {
          query: { lat, lng }
        });
        if (reverse?.label) label = reverse.label;
      } catch {
        // Label is optional — elevation still works from GPS coords
      }

      isRequestingGps.value = false;
      await resolveElevation(lat, lng, label, 'gps');
    },
    (error) => {
      isRequestingGps.value = false;
      showTownFallback.value = true;
      if (error.code === error.PERMISSION_DENIED) {
        locationError.value = 'Location permission denied. Please allow access or select a town below.';
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        locationError.value = 'Could not get your location. Please select a town below.';
      } else if (error.code === error.TIMEOUT) {
        locationError.value = 'Location request timed out. Please try again or select a town.';
      } else {
        locationError.value = 'Could not get your location. Please select a town below.';
      }
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 60000
    }
  );
};

const searchPlaces = async (q: string) => {
  if (q.trim().length < 2) {
    placeSuggestions.value = [];
    return;
  }

  isSearchingPlaces.value = true;
  locationError.value = '';
  try {
    const data = await $fetch<{ places: PlaceSuggestion[] }>('/api/ac-calculator/places', {
      query: { q: q.trim() }
    });
    placeSuggestions.value = data.places || [];
    showSuggestions.value = placeSuggestions.value.length > 0;
  } catch (error) {
    console.error('Places search failed:', error);
    placeSuggestions.value = [];
    showSuggestions.value = false;
  } finally {
    isSearchingPlaces.value = false;
  }
};

const onAddressInput = () => {
  clearLocation();
  if (placesDebounceTimer) clearTimeout(placesDebounceTimer);
  placesDebounceTimer = setTimeout(() => {
    searchPlaces(addressQuery.value);
  }, 300);
};

const onAddressBlur = () => {
  setTimeout(() => {
    showSuggestions.value = false;
  }, 200);
};

const selectPlace = async (place: PlaceSuggestion) => {
  addressQuery.value = place.label;
  placeSuggestions.value = [];
  showSuggestions.value = false;
  await resolveElevation(place.lat, place.lng, place.label, 'town');
};

const handleCalculate = async () => {
  if (!canCalculate.value) return;

  recommendation.value = calculateBTU({
    ...dimensions.value,
    ...dimensionsInMeters.value
  });

  trackAcEvent('ac_calculator_use', {
    required_btu: recommendation.value.requiredBTU,
    cubic_meters: recommendation.value.cubicMeters,
    facing_sunset: dimensions.value.facingSunset,
    iron_roof: dimensions.value.ironRoof,
    location_source: locationSource.value || undefined,
    town: selectedAddress.value || undefined,
    dimension_unit: unit.value
  });

  isLoadingProducts.value = true;
  try {
    const { data } = await useAsyncGql('getProducts', {
      slug: ['menu-aircon', 'air-conditioner'],
      first: 100
    });

    if (data.value?.products?.nodes) {
      const allProducts = data.value.products.nodes.filter((p: any) => isAirConditioner(p));
      acCombination.value = findBestACCombination(allProducts, recommendation.value.requiredBTU);
    }
  } catch (error) {
    console.error('Failed to fetch products:', error);
  } finally {
    isLoadingProducts.value = false;
  }

  step.value = 'results';
};

/** Go back to form — keep all user inputs (dimensions, location, options) */
const handleCalculateAgain = () => {
  step.value = 'input';
  // Re-open town search if they previously picked a town
  if (locationSource.value === 'town' && addressQuery.value) {
    showTownFallback.value = true;
  }
  placeSuggestions.value = [];
  showSuggestions.value = false;
  locationError.value = '';
};

/** Full wipe — only if user explicitly needs a blank form later */
const handleReset = () => {
  session.value.step = 'input';
  session.value.unit = 'm';
  session.value.dimensions.length = DEFAULT_DIMENSIONS.length;
  session.value.dimensions.width = DEFAULT_DIMENSIONS.width;
  session.value.dimensions.height = DEFAULT_DIMENSIONS.height;
  session.value.dimensions.facingSunset = false;
  session.value.dimensions.ironRoof = false;
  session.value.dimensions.elevationMeters = null;
  session.value.addressQuery = '';
  session.value.selectedAddress = '';
  session.value.locationSource = null;
  session.value.locationReadyLabel = '';
  session.value.resolvedRegion = '';
  session.value.resolvedCoeff = null;
  session.value.showTownFallback = false;
  session.value.recommendation = null;
  session.value.acCombination = null;
  placeSuggestions.value = [];
  showSuggestions.value = false;
  locationError.value = '';
};

const handleClose = () => {
  emit('close');
};

const formatBTU = (btu: number) => {
  if (!btu || btu === 0) return '0 BTU|Hr';
  return `${btu.toLocaleString()} BTU|Hr`;
};

const getProductModel = (product: any) => product?.sku || null;

const { generateProductUrl } = useHelpers();

const trackAcEvent = (event: string, params: Record<string, string | number | boolean | undefined> = {}) => {
  if (!import.meta.client) return;
  try {
    const { gtag } = useGtag();
    gtag('event', event, params);
  } catch (error) {
    console.warn('[AC Calculator] analytics failed:', error);
  }
};

const trackProductClick = (product: any) => {
  trackAcEvent('ac_calculator_product_click', {
    item_id: product?.databaseId || product?.id || '',
    item_name: product?.name || '',
    item_sku: product?.sku || '',
    required_btu: recommendation.value?.requiredBTU
  });
};

const formatPrice = (product: any) => {
  const rawPrice = product.rawSalePrice || product.rawRegularPrice;
  if (!rawPrice) return '';
  const num = parseFloat(rawPrice);
  return `Rs ${num.toLocaleString()}`;
};

const formatRegularPrice = (product: any) => {
  if (!product.rawRegularPrice) return '';
  const num = parseFloat(product.rawRegularPrice);
  return `Rs ${num.toLocaleString()}`;
};

onBeforeUnmount(() => {
  if (placesDebounceTimer) clearTimeout(placesDebounceTimer);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-75"
        @click="handleClose"
      >
        <div
          class="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-lg shadow-2xl overflow-hidden"
          @click.stop
        >
          <!-- Close button -->
          <button
            @click="handleClose"
            type="button"
            class="absolute top-4 right-4 z-10 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div class="overflow-y-auto max-h-[90vh]">
            <!-- Header -->
            <div class="bg-primary text-white p-6">
              <h2 class="text-2xl font-bold mb-2">Choose the Right Air Conditioner</h2>
              <p class="text-sm opacity-90">Calculate cooling capacity required for my room</p>
              <p class="text-sm opacity-90">We offer on-demand AC surveys to help you assess your cooling requirements, installation feasibility and any other specific needs you may have</p>
            </div>

            <!-- Step 1: Input Form -->
            <div v-if="step === 'input'" class="p-6">
              <form @submit.prevent="handleCalculate">
                <!-- Room Size Calculator -->
                <div class="mb-6">
                  <h3 class="text-lg font-semibold mb-4">What is your Room Size?</h3>

                  <div class="grid grid-cols-2 gap-2 mb-4" role="group" aria-label="Dimension unit">
                    <button
                      v-for="option in (['m', 'ft'] as DimensionUnit[])"
                      :key="option"
                      type="button"
                      class="py-2 px-3 text-sm font-semibold rounded-lg border transition-colors duration-200"
                      :class="unit === option
                        ? 'bg-primary text-white border-primary'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-primary'"
                      :aria-pressed="unit === option"
                      @click="setUnit(option)"
                    >
                      {{ option === 'm' ? 'Metres' : 'Feet' }}
                    </button>
                  </div>

                  <div class="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        L <span class="text-gray-400">[{{ unitLabel }}]</span>
                      </label>
                      <input
                        v-model.number="dimensions.length"
                        type="number"
                        min="1"
                        step="0.1"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        W <span class="text-gray-400">[{{ unitLabel }}]</span>
                      </label>
                      <input
                        v-model.number="dimensions.width"
                        type="number"
                        min="1"
                        step="0.1"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        H <span class="text-gray-400">[{{ unitLabel }}]</span>
                      </label>
                      <input
                        v-model.number="dimensions.height"
                        type="number"
                        min="1"
                        step="0.1"
                        required
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div class="text-center text-sm text-gray-600 mb-4">
                    Room Volume: <span class="font-semibold text-primary">{{ roomVolume }} {{ volumeUnitLabel }}</span>
                  </div>

                  <!-- Location: GPS primary, town fallback -->
                  <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                      Room location
                    </label>

                    <button
                      type="button"
                      class="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      :disabled="isRequestingGps || isResolvingElevation"
                      @click="useMyLocation"
                    >
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span v-if="isRequestingGps">Getting your location…</span>
                      <span v-else-if="isResolvingElevation && locationSource !== 'town'">Resolving elevation…</span>
                      <span v-else>Use my location</span>
                    </button>

                    <p v-if="locationReadyLabel && !locationError" class="text-xs text-primary font-medium mt-2">
                      Location set{{ locationReadyLabel !== 'Current location' ? `: ${locationReadyLabel}` : '' }}
                    </p>
                    <p v-if="locationError" class="text-xs text-red-600 mt-2">{{ locationError }}</p>
                    <p v-else-if="!locationReadyLabel" class="text-xs text-gray-500 mt-2">
                      Use your location for accurate elevation (sea-level). Be at or near the room.
                    </p>

                    <button
                      type="button"
                      class="mt-3 text-sm text-primary underline underline-offset-2"
                      @click="showTownFallback = !showTownFallback"
                    >
                      {{ showTownFallback ? 'Hide town search' : 'Or select a town instead' }}
                    </button>

                    <div v-if="showTownFallback" class="mt-3 relative">
                      <input
                        v-model="addressQuery"
                        type="text"
                        autocomplete="off"
                        placeholder="start typing town"
                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        @input="onAddressInput"
                        @focus="showSuggestions = placeSuggestions.length > 0"
                        @blur="onAddressBlur"
                      />

                      <ul
                        v-if="showSuggestions && placeSuggestions.length"
                        class="absolute z-20 left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg"
                      >
                        <li
                          v-for="place in placeSuggestions"
                          :key="place.id"
                          class="px-3 py-2 text-sm text-gray-800 cursor-pointer hover:bg-gray-50"
                          @mousedown.prevent="selectPlace(place)"
                        >
                          {{ place.label }}
                        </li>
                      </ul>

                      <p class="text-xs text-gray-400 mt-1">
                        Town data ©
                        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" class="underline">OpenStreetMap contributors</a>
                      </p>
                    </div>
                  </div>

                  <!-- Environmental Factors -->
                  <div class="space-y-3">
                    <label class="flex items-center gap-3 cursor-pointer">
                      <input
                        v-model="dimensions.facingSunset"
                        type="checkbox"
                        class="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary"
                      />
                      <span class="text-sm text-gray-700">Room facing sunset</span>
                    </label>

                    <label class="flex items-center gap-3 cursor-pointer">
                      <input
                        v-model="dimensions.ironRoof"
                        type="checkbox"
                        class="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary"
                      />
                      <span class="text-sm text-gray-700">Iron roof</span>
                    </label>
                  </div>
                </div>

                <!-- Disclaimer -->
                <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
                  <p class="text-xs text-gray-600">
                    For multi-storeys & apartments, we recommend a survey to assess site conditions and accessibility, to determine whether or not the installation of the Outdoor Unit is in compliance with syndic Terms of Reference [aka "Cahier des Charges"]
                  </p>
                </div>

                <!-- Calculate Button -->
                <button
                  type="submit"
                  :disabled="!canCalculate"
                  class="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Calculate Recommended Cooling Capacity
                </button>
              </form>
            </div>

            <!-- Step 2: Results -->
            <div v-else-if="step === 'results'" class="p-6">
              <!-- BTU Result -->
              <div class="bg-primary text-white rounded-lg p-6 mb-6 text-center">
                <p class="text-sm opacity-90 mb-2">Recommended Cooling Capacity</p>
                <p class="text-4xl font-bold mb-1">{{ formatBTU(recommendation.requiredBTU) }}</p>
                <p class="text-xs opacity-75">Based on {{ roomVolume }} {{ volumeUnitLabel }} room volume</p>
              </div>

              <!-- Loading State -->
              <div v-if="isLoadingProducts" class="text-center py-8">
                <LoadingIcon stroke="4" size="48" color="#000" />
                <p class="text-gray-600 mt-4">Finding perfect AC models for you...</p>
              </div>

              <!-- Recommended Products -->
              <div v-else>
                <div v-if="acCombination">
                  <!-- Single Unit Recommendation -->
                  <div v-if="acCombination.isSingleUnit">
                    <h3 class="text-lg font-semibold mb-4">
                      Recommended Models ({{ formatBTU(acCombination.units[0].btu) }}):
                    </h3>

                    <div class="space-y-3 mb-6">
                      <NuxtLink
                        v-for="product in acCombination.units[0].products"
                        :key="product.databaseId"
                        :to="generateProductUrl(product)"
                        class="block border border-gray-200 rounded-lg p-4 hover:border-primary hover:shadow-md transition-all duration-200"
                        @click="trackProductClick(product)"
                      >
                        <div class="flex items-center gap-4">
                          <div class="w-20 h-20 flex-shrink-0">
                            <NuxtImg
                              v-if="product.image?.sourceUrl"
                              :src="product.image.sourceUrl"
                              :alt="product.name"
                              class="w-full h-full object-contain"
                              loading="lazy"
                            />
                          </div>

                          <div class="flex-1 min-w-0">
                            <h4 class="font-semibold text-gray-900 mb-1 line-clamp-2">{{ product.name }}</h4>
                            <p v-if="getProductModel(product)" class="text-xs text-gray-500 uppercase font-bold mb-2">MODEL {{ getProductModel(product) }}</p>
                            <div class="flex items-center gap-2 flex-wrap">
                              <p
                                class="text-lg font-bold"
                                :class="product.salePrice ? 'text-primary' : 'text-gray-800'"
                              >{{ formatPrice(product) }}</p>
                              <span
                                v-if="product.salePrice"
                                class="text-xs font-semibold bg-primary text-white px-2 py-0.5 rounded"
                              >
                                Promo
                              </span>
                            </div>
                            <p
                              v-if="product.salePrice && product.regularPrice"
                              class="text-xs text-gray-500 line-through mt-1"
                            >{{ formatRegularPrice(product) }}</p>
                          </div>

                          <div class="flex-shrink-0">
                            <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                            </svg>
                          </div>
                        </div>
                      </NuxtLink>
                    </div>
                  </div>

                  <!-- Multi-Unit Combination -->
                  <div v-else>
                    <h3 class="text-lg font-semibold mb-2">
                      Suggested Combination:
                    </h3>
                    <p class="text-sm text-gray-600 mb-4">
                      Your room requires multiple AC units for optimal cooling
                    </p>

                    <div class="space-y-6 mb-6">
                      <div
                        v-for="(unit, unitIndex) in acCombination.units"
                        :key="unitIndex"
                        class="border border-gray-300 rounded-lg p-4 bg-gray-50"
                      >
                        <div class="flex items-center gap-3 mb-4 pb-3 border-b border-gray-200">
                          <div class="flex-shrink-0 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg">
                            {{ unit.count }}×
                          </div>
                          <div>
                            <p class="font-bold text-gray-900">{{ formatBTU(unit.btu) }} Units</p>
                            <p class="text-sm text-gray-600">Choose {{ unit.count }} from options below</p>
                          </div>
                        </div>

                        <div class="space-y-3">
                          <NuxtLink
                            v-for="product in unit.products"
                            :key="product.databaseId"
                            :to="generateProductUrl(product)"
                            class="block border border-gray-200 bg-white rounded-lg p-3 hover:border-primary hover:shadow-md transition-all duration-200"
                            @click="trackProductClick(product)"
                          >
                            <div class="flex items-center gap-3">
                              <div class="w-16 h-16 flex-shrink-0">
                                <NuxtImg
                                  v-if="product.image?.sourceUrl"
                                  :src="product.image.sourceUrl"
                                  :alt="product.name"
                                  class="w-full h-full object-contain"
                                  loading="lazy"
                                />
                              </div>

                              <div class="flex-1 min-w-0">
                                <h4 class="font-semibold text-gray-900 text-sm line-clamp-2">{{ product.name }}</h4>
                                <p v-if="getProductModel(product)" class="text-xs text-gray-500 uppercase font-bold">MODEL {{ getProductModel(product) }}</p>
                                <div class="flex items-center gap-2 flex-wrap mt-1">
                                  <p
                                    class="text-sm font-bold"
                                    :class="product.salePrice ? 'text-primary' : 'text-gray-800'"
                                  >{{ formatPrice(product) }}</p>
                                  <span
                                    v-if="product.salePrice"
                                    class="text-xs font-semibold bg-primary text-white px-1.5 py-0.5 rounded"
                                  >
                                    Promo
                                  </span>
                                </div>
                                <p
                                  v-if="product.salePrice && product.regularPrice"
                                  class="text-xs text-gray-500 line-through mt-0.5"
                                >{{ formatRegularPrice(product) }}</p>
                              </div>

                              <div class="flex-shrink-0">
                                <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                                </svg>
                              </div>
                            </div>
                          </NuxtLink>
                        </div>
                      </div>
                    </div>

                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div class="flex justify-between items-center">
                        <span class="font-semibold text-gray-700">Total:</span>
                        <span class="text-lg font-bold text-primary">{{ formatBTU(acCombination.totalBTU) }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div v-else class="text-center py-8 text-gray-600">
                  <p class="mb-2">Unable to find suitable AC combination</p>
                  <p class="text-sm">Please contact us for assistance with your specific requirements.</p>
                </div>

                <!-- Action Buttons -->
                <div class="flex gap-3">
                  <button
                    @click="handleCalculateAgain"
                    type="button"
                    class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                  >
                    Calculate Again
                  </button>
                  <button
                    @click="handleClose"
                    type="button"
                    class="flex-1 bg-primary hover:bg-primary-dark text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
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

.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.3s ease;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.9);
}
</style>
