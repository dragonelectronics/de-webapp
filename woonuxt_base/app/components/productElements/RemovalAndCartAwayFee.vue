<template>
  <div v-if="showSection" class="mb-6 md:mb-8">
    <div class="flex items-center gap-2 mb-4">
      <Icon name="ion:warning" class="w-5 h-5 text-amber-500 flex-shrink-0" aria-hidden="true" />
      <h3 class="text-lg font-semibold">{{ sectionTitle }}</h3>
    </div>
    <div class="p-4 border rounded-lg" style="background-color: #F5F5F5;">
      <div class="space-y-2">
        <!-- Aircon: Removal fee -->
        <label
          v-if="showRemovalFeeOption"
          class="flex items-center justify-between p-3 rounded bg-white hover:bg-gray-50 cursor-pointer transition-colors"
        >
          <div class="flex items-center space-x-3">
            <input
              v-model="selectedRemoval"
              type="checkbox"
              class="w-4 h-4 text-accent bg-gray-100 border-gray-300 rounded focus:ring-accent focus:ring-2"
            />
            <span class="text-sm text-gray-900">Removal Fee</span>
          </div>
          <span class="text-sm font-semibold text-accent">{{ formatPrice(removalOnlyPrice) }}</span>
        </label>
        <!-- Aircon: Removal + cart away fee -->
        <label
          v-if="showRemovalCartAwayOption"
          class="flex items-center justify-between p-3 rounded bg-white hover:bg-gray-50 cursor-pointer transition-colors"
        >
          <div class="flex items-center space-x-3">
            <input
              v-model="selectedRemovalCartAway"
              type="checkbox"
              class="w-4 h-4 text-accent bg-gray-100 border-gray-300 rounded focus:ring-accent focus:ring-2"
            />
            <span class="text-sm text-gray-900">Removal + Cart Away Fee</span>
          </div>
          <span class="text-sm font-semibold text-accent">{{ formatPrice(fees.removal_cartaway_fee!) }}</span>
        </label>
        <!-- Other appliances: Cart away fee only -->
        <label
          v-if="showCartAwayOnlyOption"
          class="flex items-center justify-between p-3 rounded bg-white hover:bg-gray-50 cursor-pointer transition-colors"
        >
          <div class="flex items-center space-x-3">
            <input
              v-model="selectedCartAway"
              type="checkbox"
              class="w-4 h-4 text-accent bg-gray-100 border-gray-300 rounded focus:ring-accent focus:ring-2"
            />
            <span class="text-sm text-gray-900">Cart Away Fee ONLY</span>
          </div>
          <span class="text-sm font-semibold text-accent">{{ formatPrice(fees.cartaway_fee!) }}</span>
        </label>
      </div>
      <p
        v-if="isBuiltInProduct && showCartAwayOnlyOption"
        class="text-xs text-gray-500 mt-3"
      >
        Removal is not applicable for this product. We offer a Cart Away service only.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface RemovalCartAwayFees {
  cartaway_fee?: number;
  removal_cartaway_fee?: number;
  removal_only?: number;
}

const props = defineProps<{
  product: any;
  fees: RemovalCartAwayFees | null | undefined;
}>();

const emit = defineEmits<{
  'selection-changed': [items: Array<{ name: string; price: number }>];
}>();

const { isAirConditioner, isSmallAppliance } = useProductExtensions();

const selectedRemoval = ref(false);
const selectedRemovalCartAway = ref(false);
const selectedCartAway = ref(false);

const isBuiltInProduct = computed(() => {
  const categories = props?.product?.productCategories?.nodes;
  return Array.isArray(categories) && categories.some((c: any) => c?.slug === 'built-in-appliance');
});

const showSection = computed(() => {
  if (!props.product || !props.fees) return false;
  if (isSmallAppliance(props.product)) return false;
  return hasAnyFee(props.fees);
});

function hasAnyFee(f: RemovalCartAwayFees): boolean {
  return (f.cartaway_fee != null && f.cartaway_fee > 0) ||
    (f.removal_cartaway_fee != null && f.removal_cartaway_fee > 0) ||
    (f.removal_only != null && f.removal_only > 0);
}

const removalOnlyPrice = computed(() => {
  const f = props.fees;
  if (!f?.removal_only || f.removal_only <= 0) return 0;
  return f.removal_only;
});

const showRemovalFeeOption = computed(() => {
  if (!props.product || removalOnlyPrice.value <= 0) return false;
  return isAirConditioner(props.product);
});

const showRemovalCartAwayOption = computed(() => {
  if (!props.product || !props.fees?.removal_cartaway_fee || props.fees.removal_cartaway_fee <= 0) return false;
  return isAirConditioner(props.product);
});

const showCartAwayOnlyOption = computed(() => {
  if (!props.product || !props.fees?.cartaway_fee || props.fees.cartaway_fee <= 0) return false;
  return !isAirConditioner(props.product) && !isSmallAppliance(props.product);
});

const sectionTitle = computed(() => {
  const hasRemoval = showRemovalFeeOption.value || showRemovalCartAwayOption.value;
  return hasRemoval ? 'Removal | Cart Away Fee' : 'Cart Away Fee';
});

const formatPrice = (price: number) => {
  if (isNaN(price) || price == null) return 'Rs 0';
  return `Rs ${price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

const selectedItems = computed(() => {
  const items: Array<{ name: string; price: number }> = [];
  const f = props.fees;
  if (!f) return items;
  if (selectedRemoval.value && f.removal_only != null && f.removal_only > 0) {
    items.push({ name: 'Removal fee', price: f.removal_only });
  }
  if (selectedRemovalCartAway.value && f.removal_cartaway_fee != null && f.removal_cartaway_fee > 0) {
    items.push({ name: 'Removal + cart away fee', price: f.removal_cartaway_fee });
  }
  if (selectedCartAway.value && f.cartaway_fee != null && f.cartaway_fee > 0) {
    items.push({ name: 'Cart away fee', price: f.cartaway_fee });
  }
  return items;
});

watch(selectedItems, (items) => {
  emit('selection-changed', items);
}, { immediate: true, deep: true });
</script>
