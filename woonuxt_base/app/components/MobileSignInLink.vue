<script setup lang="ts">
const { viewer } = useAuth();
</script>

<template>
  <NuxtLink to="/my-account" title="My Account" class="inline-flex aspect-square items-center">
    <Transition name="pop-in" mode="out-in">
      <UserInitials v-if="viewer" :user="viewer" :size="22" class="transform scale-125 shadow-md" />
      <Icon v-else name="ion:person-outline" size="22" />
    </Transition>
  </NuxtLink>
</template>

<style scoped>
.pop-in-enter-active,
.pop-in-leave-active {
  transition: transform 0.3s;
}

.pop-in-enter-from,
.pop-in-leave-to {
  transform: scale(0);
}
</style>
