<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useFiltering } from '../../composables/useFiltering';

const { t } = useI18n();
const { resetFilter } = useFiltering();
</script>

<template>
  <button class="bg-accent rounded-lg font-bold mt-8 text-center text-white text-sm w-full p-2" @click="resetFilter">
    {{ t('messages.general.clearFilters') }}
  </button>
</template>
