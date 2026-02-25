<template>
  <div v-if="accessories && accessories.length > 0" class="mb-6">
    <div class="flex items-center gap-2 mb-4">
      <svg class="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z" />
      </svg>
      <h3 class="text-lg font-semibold">Product Accessories</h3>
    </div>
    <div class="space-y-3">
      <div
        v-for="accessory in accessories"
        :key="accessory.id"
        class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
      >
        <div class="flex items-center space-x-3">
          <input
            :id="`accessory-${accessory.id}`"
            v-model="selectedAccessories"
            :value="accessory.id"
            type="checkbox"
            class="w-4 h-4 text-accent bg-gray-100 border-gray-300 rounded focus:ring-accent focus:ring-2"
          />
          <label
            :for="`accessory-${accessory.id}`"
            class="flex-1 cursor-pointer"
          >
            <div class="text-sm text-gray-900">{{ accessory.name }}</div>
            <div v-if="accessory.description" class="text-sm text-gray-600">
              {{ accessory.description }}
            </div>
          </label>
        </div>
        <div class="font-semibold text-accent">
          {{ formatPrice(accessory.price) }}
        </div>
      </div>
    </div>
    <div v-if="selectedAccessories.length > 1" class="mt-3 pt-3 border-t">
      <div class="flex justify-between items-center font-semibold">
        <span>Accessories Total:</span>
        <span class="text-accent">{{ formatPrice(totalAccessoriesPrice) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Accessory {
  id: number;
  name: string;
  description?: string;
  price: number;
}

interface Props {
  accessories: Accessory[];
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'accessories-changed': [accessories: Accessory[]];
}>();

const selectedAccessories = ref<number[]>([]);

const totalAccessoriesPrice = computed(() => {
  return selectedAccessories.value.reduce((total, accessoryId) => {
    const accessory = props.accessories.find(acc => acc.id === accessoryId);
    return total + (accessory?.price || 0);
  }, 0);
});

const selectedAccessoryItems = computed(() => {
  return props.accessories.filter(acc => selectedAccessories.value.includes(acc.id));
});

// Format price using MUR currency
const formatPrice = (price: number) => {
  if (isNaN(price) || price === null || price === undefined) {
    return 'Rs 0';
  }
  return `Rs ${price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

// Watch for changes in selected accessories and emit the event
watch(selectedAccessoryItems, (newAccessories) => {
  emit('accessories-changed', newAccessories);
}, { immediate: true });
</script>
