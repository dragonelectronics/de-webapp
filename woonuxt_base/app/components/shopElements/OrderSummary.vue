<script setup>
const { cart, isUpdatingCart } = useCart();
</script>

<template>
  <aside v-if="cart" class="bg-white rounded-lg shadow-lg mb-8 w-full min-h-[280px] p-4 sm:p-8 relative md:max-w-md md:top-32 md:sticky">
    <h2 class="mb-6 text-xl font-semibold leading-none">{{ $t('messages.shop.orderSummary') }}</h2>

    <ul class="flex flex-col gap-4 overflow-y-auto">
      <CartCard v-for="item in cart.contents.nodes" :key="item.key" :item />
    </ul>

    <div class="grid gap-1 text-sm text-gray-500 mt-4">
      <div class="flex justify-between">
        <span>Subtotal</span>
        <span class="tabular-nums" v-html="cart.subtotal" />
      </div>
      <div v-if="cart.shippingTotal && cart.shippingTotal !== '₨0.00'" class="flex justify-between">
        <span>Delivery Fee</span>
        <span class="tabular-nums" v-html="cart.shippingTotal" />
      </div>
      <div v-if="cart.discountTotal && cart.rawDiscountTotal && parseFloat(cart.rawDiscountTotal)" class="flex justify-between text-green-600">
        <span>Discount</span>
        <span class="tabular-nums">-<span v-html="cart.discountTotal" /></span>
      </div>
      <hr class="my-1" />
      <div class="flex justify-between font-semibold">
        <span>{{ $t('messages.shop.total') }}</span>
        <span class="text-lg font-bold text-gray-700 tabular-nums" v-html="cart.total" />
      </div>
    </div>

    <slot></slot>

    <div v-if="isUpdatingCart" class="absolute inset-0 flex items-center justify-center bg-white bg-opacity-50">
      <LoadingIcon />
    </div>
  </aside>
</template>
