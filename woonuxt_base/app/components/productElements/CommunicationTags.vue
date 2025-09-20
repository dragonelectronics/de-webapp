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
  color: #fff;
  line-height: 1.2;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.communication-tag--new-arrival { background-color: #666666; }
.communication-tag--limited-stock { background-color: #666666; }
.communication-tag--best-seller { background-color: #666666; }
.communication-tag--trending { background-color: #666666; }
</style> 