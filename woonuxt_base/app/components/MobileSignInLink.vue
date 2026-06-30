<script setup lang="ts">
const { viewer } = useAuth();
</script>

<template>
  <NuxtLink to="/my-account" title="My Account" class="inline-flex aspect-square items-center justify-center w-[24px] h-[24px]">
    <Transition name="pop-in" mode="out-in">
      <UserInitials v-if="viewer" :user="viewer" :size="28" />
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
