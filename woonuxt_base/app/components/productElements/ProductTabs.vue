<script setup lang="ts">
const { product } = defineProps({
  product: { type: Object as PropType<Product>, required: true },
});
const { storeSettings } = useAppConfig();

// Extract custom fields from metaData
const customFields = computed(() => {
  if (!product.metaData) return [];
  
  const fields = ['dimension', 'warranty'];
  
  return product.metaData
    .filter(meta => meta && fields.includes(meta.key) && meta.value)
    .map(meta => ({
      key: meta!.key,
      value: meta!.value,
      label: getFieldLabel(meta!.key)
    }));
});

// Get display label for custom field
const getFieldLabel = (key: string): string => {
  const labels: Record<string, string> = {
    '_dimension': 'Dimensions',
    '_warranty': 'Warranty'
  };
  return labels[key] || key.charAt(0).toUpperCase() + key.slice(1);
};

// Check if specifications tab should be shown
const hasCustomFields = computed(() => customFields.value.length > 0);

// Determine initial tab based on available content
const getInitialTab = () => {
  if (product.description) return 0; // Features tab
  if (hasCustomFields.value) return 1; // Specifications tab
  if (storeSettings.showReviews) return 2; // Reviews tab
  return 0; // Default to first available tab
};

const show = ref(getInitialTab());
</script>

<template>
  <div>
    <nav class="border-b flex gap-8 tabs">
      <button v-if="product.description" type="button" :class="show === 0 ? 'active' : ''" @click.prevent="show = 0">{{ $t('messages.shop.productDescription') }}</button>
      <button v-if="hasCustomFields" type="button" :class="show === 1 ? 'active' : ''" @click.prevent="show = 1">{{ $t('messages.shop.productSpecifications') }}</button>
      <button v-if="storeSettings.showReviews" type="button" :class="show === 2 ? 'active' : ''" @click.prevent="show = 2">{{ $t('messages.shop.reviews') }} ({{ product.reviewCount }})</button>
    </nav>
    <div class="tab-contents">
      <div v-if="show === 0 && product.description" class="font-light mt-8 prose prose-lg max-w-none" v-html="product.description" />
      <div v-if="show === 1 && hasCustomFields" class="font-light mt-8 lg:w-1/2">
        <div class="grid gap-6">
          <div v-for="field in customFields" :key="field.key" class="border-b border-gray-200 pb-6 last:border-b-0">
            <h4 class="font-semibold text-gray-900 mb-3 text-lg">{{ field.label }}</h4>
            <div class="text-gray-700 prose prose-sm max-w-none" v-html="field.value" />
          </div>
        </div>
      </div>
      <ProductReviews v-if="show === 2" :product="product" />
    </div>
  </div>
</template>

<style lang="postcss" scoped>
.tabs button {
  @apply border-transparent border-b-2 text-lg pb-8;
  margin-bottom: -1px;
}

.tabs button.active {
  @apply border-primary text-primary;
}

/* Style tables in custom fields */
.tab-contents :deep(table) {
  @apply w-full border-collapse border-spacing-0 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden my-4;
  font-family: 'Segoe UI', Tahoma, sans-serif;
  font-size: 14px;
  color: #222;
}

.tab-contents :deep(table th),
.tab-contents :deep(table td) {
  @apply px-4 py-3 text-center border-b border-white/25;
}

.tab-contents :deep(table th) {
  @apply bg-white/35 font-semibold border-r border-white/30;
}

.tab-contents :deep(table tbody tr:last-child th),
.tab-contents :deep(table tbody tr:last-child td) {
  @apply border-b-0;
}

.tab-contents :deep(table tbody tr:first-child th:first-child) {
  @apply rounded-tl-xl;
}

.tab-contents :deep(table tbody tr:first-child td:last-child) {
  @apply rounded-tr-xl;
}

.tab-contents :deep(table tbody tr:last-child th:first-child) {
  @apply rounded-bl-xl;
}

.tab-contents :deep(table tbody tr:last-child td:last-child) {
  @apply rounded-br-xl;
}
</style>
