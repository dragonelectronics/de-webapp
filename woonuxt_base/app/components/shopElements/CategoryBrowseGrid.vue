<script setup lang="ts">
import { COMPARE_CATEGORY_LINKS } from '~/config/compare-config';

defineProps<{
  label?: string;
}>();
</script>

<template>
  <div>
    <p v-if="label" class="text-sm font-medium text-gray-700 mb-3">{{ label }}</p>
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 max-w-xl mx-auto">
      <NuxtLink
        v-for="cat in COMPARE_CATEGORY_LINKS"
        :key="cat.slug"
        :to="`/${cat.slug}`"
        class="text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-2 hover:border-primary hover:text-primary transition-colors"
      >
        {{ cat.label }}
      </NuxtLink>
    </div>
  </div>
</template>
