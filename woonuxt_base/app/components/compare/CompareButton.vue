<script setup lang="ts">
import type { CompareProductInput } from '~/utils/compare-product';

const props = defineProps<{
  product: CompareProductInput;
  compact?: boolean;
}>();

const { toggleCompare, isInCompare, isCompareEligible, lastMessage } = useCompare();

const eligible = computed(() => isCompareEligible(props.product));
const isCompared = computed(() => (props.product.databaseId ? isInCompare(props.product.databaseId) : false));

const handleClick = (event: Event) => {
  event.preventDefault();
  event.stopPropagation();
  toggleCompare(props.product);
};
</script>

<template>
  <button
    v-if="eligible"
    type="button"
    :class="[
      compact
        ? 'bg-white rounded-xl transition-colors duration-200 flex items-center justify-center aspect-square'
        : 'cursor-pointer flex mt-4 text-sm text-gray-400 gap-2 items-center',
    ]"
    :title="isCompared ? 'Remove from compare' : 'Add to compare'"
    @click="handleClick"
  >
    <Icon
      :name="isCompared ? 'ion:git-compare' : 'ion:git-compare-outline'"
      :size="compact ? 30 : 18"
      :class="isCompared ? 'text-primary' : compact ? 'text-gray-600' : ''"
    />
    <span v-if="!compact">{{ isCompared ? 'Remove from Compare' : 'Add to Compare' }}</span>
  </button>
  <p
    v-if="lastMessage && !compact"
    class="text-xs text-accent mt-1"
    role="status"
  >
    {{ lastMessage }}
  </p>
</template>
