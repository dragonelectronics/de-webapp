<script setup lang="ts">
import { useCommunicationTags } from '../../composables/useCommunicationTags';

const { getCommunicationTags } = useCommunicationTags();

const props = defineProps<{
  metaData?: Array<{ key: string; value: string }> | null
  /** When true, show a No Stock pill if WooCommerce is out of stock and no stock meta tag already covers it */
  showOutOfStock?: boolean
}>();

const tags = computed(() => {
  const list = getCommunicationTags(props.metaData || []);
  if (!props.showOutOfStock) return list;

  const hasStockTag = list.some((t) =>
    ['no-stock', 'sold', 'no-stock-until'].includes(t.class)
  );
  if (!hasStockTag) {
    list.push({ label: 'No Stock', class: 'no-stock' });
  }
  return list;
});
</script>

<template>
  <div v-if="tags.length > 0" class="communication-tags">
    <span
      v-for="tag in tags"
      :key="tag.label"
      :class="['communication-tag', `communication-tag--${tag.class}`]"
    >
      {{ tag.label }}
    </span>
  </div>
</template>

<style scoped>
.communication-tags {
  margin-bottom: 8px;
}

.communication-tag {
  display: inline-block;
  padding: 4px 8px;
  margin: 2px;
  border-radius: 5cqi;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  line-height: 1.2;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  letter-spacing: 0.5px;
}

.communication-tag--new-arrival { background-color: #22c55e; color: #ffffff; }
.communication-tag--limited-stock { background-color: #fbbf24; color: #dc2626; }
.communication-tag--best-seller { background-color: #666666; color: #ffffff; }
.communication-tag--trending { background-color: #666666; color: #ffffff; }
.communication-tag--no-stock { background-color: #fbbf24; color: #dc2626; }
.communication-tag--sold { background-color: #6b7280; color: #ffffff; }
.communication-tag--shop-pickup { background-color: #f97316; color: #ffffff; }
.communication-tag--no-stock-until { background-color: #fbbf24; color: #dc2626; }
.communication-tag--last-on-display { background-color: #dc2626; color: #ffffff; }
.communication-tag--coming-soon { background-color: #FCEE1F; color: #000000; }
</style> 