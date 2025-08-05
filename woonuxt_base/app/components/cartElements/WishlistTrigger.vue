<script setup>
const { theList, isEmpty } = useWishlist();
const { wishlistLink } = useAuth();
</script>

<template>
  <NuxtLink :to="wishlistLink" class="relative cursor-pointer inline-flex" title="Wishlist">
    <Icon name="ion:heart-outline" size="22" class="mr-1 md:mr-0" />
    <ClientOnly>
      <Transition name="popIn" mode="out-in">
        <span
          v-if="!isEmpty"
          class="bg-accent rounded-full text-white leading-none min-w-[16px] p-[3px] -top-1 -right-1 md:-right-2 text-[10px] absolute inline-flex justify-center items-center">
          {{ theList.length }}
        </span>
      </Transition>
    </ClientOnly>
  </NuxtLink>
</template>

<style lang="postcss">
/* popIn */
.popIn-enter-active,
.popIn-leave-active {
  transition: all 200ms cubic-bezier(0, 0, 0.57, 1.61);
}

.popIn-enter-from,
.popIn-leave-to {
  transform: scale(0);
}
</style> 