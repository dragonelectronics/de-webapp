<script setup lang="ts">
import { useCommunicationTags } from '../../composables/useCommunicationTags';

const { getCommunicationTags } = useCommunicationTags();

const props = defineProps<{
  metaData: Array<{ key: string; value: string }>
}>();

const tags = computed(() => getCommunicationTags(props.metaData));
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

.communication-tag--new-arrival { background-color: #19c265; color:rgb(0, 0, 0) }
.communication-tag--limited-stock { background-color: #fbff00; color:rgb(0, 0, 0) }
.communication-tag--best-seller { background-color: #666666; }
.communication-tag--trending { background-color: #666666; }
.communication-tag--no-stock { background-color: #ff4444; color: #fbff00; }
.communication-tag--sold { background-color: #4b5563; color: #ffffff; }
.communication-tag--shop-pickup { background-color: #2563eb; color: #ffffff; }
.communication-tag--no-stock-until { background-color: #f97316; color: #ffffff; }
.communication-tag--last-on-display { background-color: #8b5cf6; color: #ffffff; }
</style> 