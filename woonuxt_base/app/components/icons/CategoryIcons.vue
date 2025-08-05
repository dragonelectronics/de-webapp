<template>
  <div>
    <!-- Monitor/TV Icon -->
    <svg v-if="name === 'MonitorIcon'" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
      <line x1="8" y1="21" x2="16" y2="21"/>
      <line x1="12" y1="17" x2="12" y2="21"/>
    </svg>

    <!-- Home Icon -->
    <svg v-else-if="name === 'HomeIcon'" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9,22 9,12 15,12 15,22"/>
    </svg>

    <!-- Zap/Lightning Icon -->
    <svg v-else-if="name === 'ZapIcon'" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"/>
    </svg>

    <!-- Star Icon -->
    <svg v-else-if="name === 'StarIcon'" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26 12,2"/>
    </svg>

    <!-- Square/Microwave Icon -->
    <svg v-else-if="name === 'SquareIcon'" class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
      <rect x="7" y="7" width="10" height="10" rx="1" ry="1"/>
    </svg>

    <!-- Default fallback -->
    <div v-else class="w-6 h-6 bg-gray-300 rounded"></div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  name: string;
}>();
</script> 