<script setup lang="ts">
import { StockStatusEnum } from '#woo';

defineProps({
  stockStatus: { type: String, required: false },
});
</script>

<template>
  <!-- In Stock label intentionally hidden — only surface scarcity / unavailability -->
  <span v-if="stockStatus === StockStatusEnum.OUT_OF_STOCK" class="text-red-600">{{ $t('messages.shop.outOfStock') }}</span>
  <span v-else-if="stockStatus === StockStatusEnum.ON_BACKORDER" class="text-yellow-600">{{ $t('messages.shop.onBackorder') }}</span>
</template>
