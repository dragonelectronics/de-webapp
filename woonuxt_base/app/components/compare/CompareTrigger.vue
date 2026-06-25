<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'icon' | 'text';
    label?: string;
  }>(),
  { variant: 'icon', label: 'Compare' },
);

const { isEmpty, compareCount } = useCompare();
</script>

<template>
  <NuxtLink
    to="/compare"
    :class="[
      'relative cursor-pointer',
      variant === 'text' ? 'inline-flex items-center gap-2' : 'inline-flex',
    ]"
    :title="variant === 'icon' ? 'Compare' : undefined"
  >
    <Icon v-if="variant === 'icon'" name="ion:git-compare-outline" size="22" class="mr-1 md:mr-0" />
    <span v-else>{{ label }}</span>
    <ClientOnly>
      <Transition name="popIn" mode="out-in">
        <span
          v-if="!isEmpty"
          :class="[
            'bg-accent rounded-full text-white leading-none min-w-[16px] p-[3px] text-[10px] inline-flex justify-center items-center',
            variant === 'icon'
              ? 'absolute -top-1 -right-1 md:-right-2'
              : 'static',
          ]"
        >
          {{ compareCount }}
        </span>
      </Transition>
    </ClientOnly>
  </NuxtLink>
</template>

<style lang="postcss">
.popIn-enter-active,
.popIn-leave-active {
  transition: all 200ms cubic-bezier(0, 0, 0.57, 1.61);
}

.popIn-enter-from,
.popIn-leave-to {
  transform: scale(0);
}
</style>
