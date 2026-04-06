<script setup lang="ts">
const props = defineProps<{
  modelValue: string | object;
  paymentGateways: PaymentGateways;
}>();

const paymentMethod = toRef(props, 'modelValue');
const activePaymentMethod = computed<PaymentGateway>(() => paymentMethod.value as PaymentGateway);
const emits = defineEmits(['update:modelValue']);

const updatePaymentMethod = (value: any) => {
  emits('update:modelValue', value);
};

const gatewayIconMap: Record<string, string> = {
  rogers_capital: '/icons/payment-provider-icons/roger capital.svg',
  blink: '/icons/payment-provider-icons/Blink.svg',
  myt: '/icons/payment-provider-icons/my.t.svg',
  mcb_juice: '/icons/payment-provider-icons/MCB Juice.svg',
  mcb_internet_banking: '/icons/payment-provider-icons/MCB internet banking.svg',
  sbm: '/icons/payment-provider-icons/SBM.svg',
};

// Watch for when paymentGateways data arrives (handles both immediate and async/delayed loading)
watch(
  () => props.paymentGateways?.nodes,
  (nodes) => {
    if (nodes?.length && !activePaymentMethod.value?.id) {
      updatePaymentMethod(nodes[0]);
    }
  },
  { immediate: true }
);
</script>

<template>
  <div class="flex gap-2 flex-wrap">
    <div
      v-for="gateway in paymentGateways?.nodes"
      :key="gateway.id"
      class="option"
      :class="{ 'active-option': gateway.id === activePaymentMethod.id }"
      @click="updatePaymentMethod(gateway)"
      :title="gateway?.description || gateway?.title || 'Payment Method'">
      <img
        v-if="gatewayIconMap[gateway.id]"
        :src="gatewayIconMap[gateway.id]"
        :alt="gateway.title ?? ''"
        class="h-6 w-auto object-contain" />
      <icon v-else-if="gateway.id === 'stripe'" name="ion:card-outline" size="20" />
      <icon v-else-if="gateway.id === 'paypal'" name="ion:logo-paypal" size="20" />
      <icon v-else name="ion:cash-outline" size="20" />
      <span class="text-xs font-medium leading-tight whitespace-nowrap" v-html="gateway.title" />
      <icon name="ion:checkmark-circle" size="16" class="ml-auto text-primary checkmark opacity-0 shrink-0" />
    </div>
    <div v-if="activePaymentMethod.description" class="prose block w-full">
      <p class="text-sm text-gray-500" v-html="activePaymentMethod.description" />
    </div>
  </div>
</template>

<style lang="postcss" scoped>
.option {
  @apply bg-white border rounded-lg text-gray-600 cursor-pointer flex flex-1 text-sm py-3 px-4 gap-2 items-center min-w-[130px] hover:border-purple-300 transition-colors;

  &.active-option {
    @apply border-primary cursor-default border-opacity-50 shadow-sm pointer-events-none;

    & .checkmark {
      @apply opacity-100;
    }
  }
}
</style>
