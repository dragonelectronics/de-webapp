<script setup lang="ts">
const { product } = defineProps({
  product: { type: Object as PropType<Product>, required: true },
});
const appConfig = useAppConfig() as any;
const storeSettings = appConfig?.storeSettings ?? {};

const show = ref(0); // 0 for description, 1 for reviews

/** iOS WebKit fullscreens autoplay videos unless playsinline is set — keep aesthetic muted loops on-page. */
const descriptionHtml = computed(() => {
  const html = product.description || '';
  if (!html.includes('<video')) return html;

  return html.replace(/<video\b([^>]*)>/gi, (_match, attrs: string) => {
    let next = attrs;
    if (!/\bplaysinline\b/i.test(next)) next += ' playsinline';
    if (!/\bwebkit-playsinline\b/i.test(next)) next += ' webkit-playsinline';
    if (/\bautoplay\b/i.test(next) && !/\bmuted\b/i.test(next)) next += ' muted';
    return `<video${next}>`;
  });
});
</script>

<template>
  <div>
    <!-- Only show tabs if reviews are enabled -->
    <nav v-if="storeSettings.showReviews && product.description" class="border-b flex gap-8 tabs">
      <button type="button" :class="show === 0 ? 'active' : ''" @click.prevent="show = 0">{{ $t('messages.shop.productDescription') }}</button>
      <button type="button" :class="show === 1 ? 'active' : ''" @click.prevent="show = 1">{{ $t('messages.shop.reviews') }} ({{ product.reviewCount }})</button>
    </nav>
    
    <div class="tab-contents">
      <!-- Description -->
      <div v-if="show === 0 && product.description" class="font-light mt-8 prose prose-lg max-w-none" v-html="descriptionHtml" />
      
      <!-- Reviews -->
      <ProductReviews v-if="show === 1" :product="product" />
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
