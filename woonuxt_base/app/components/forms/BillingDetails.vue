<script lang="ts" setup>
const { updateShippingLocation } = useCheckout();
const { isBillingAddressEnabled } = useCart();

const props = defineProps({
  modelValue: { type: Object, required: true },
});

const billing = toRef(props, 'modelValue');
</script>

<template>
  <div class="grid w-full gap-4 lg:grid-cols-2">
    <div class="w-full">
      <label for="first-name" class="block text-sm font-medium mb-1">{{ $t('messages.billing.firstName') }}</label>
      <input id="first-name" v-model="billing.firstName" placeholder="John" autocomplete="given-name" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
    </div>

    <div class="w-full">
      <label for="last-name" class="block text-sm font-medium mb-1">{{ $t('messages.billing.lastName') }}</label>
      <input id="last-name" v-model="billing.lastName" placeholder="Doe" autocomplete="family-name" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
    </div>

    <div v-if="isBillingAddressEnabled" class="w-full col-span-full">
      <label for="address1" class="block text-sm font-medium mb-1">{{ $t('messages.billing.address1') }}</label>
      <input id="address1" v-model="billing.address1" placeholder="123 Main St" autocomplete="street-address" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
    </div>

    <div v-if="isBillingAddressEnabled" class="w-full col-span-full">
      <label for="address2" class="block text-sm font-medium mb-1">{{ $t('messages.billing.address2') }} ({{ $t('messages.general.optional') }})</label>
      <input id="address2" v-model="billing.address2" placeholder="Apartment, studio, or floor" autocomplete="address-line2" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
    </div>

    <div v-if="isBillingAddressEnabled" class="w-full">
      <label for="city" class="block text-sm font-medium mb-1">{{ $t('messages.billing.city') }}</label>
      <input id="city" v-model="billing.city" placeholder="City / Town" autocomplete="locality" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
    </div>

    <div v-if="isBillingAddressEnabled" class="w-full">
      <label for="state" class="block text-sm font-medium mb-1">{{ $t('messages.billing.state') }}</label>
      <select id="state" v-model="billing.state" autocomplete="address-level1" @change="updateShippingLocation" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white">
        <option value="" disabled>Select a district</option>
        <option value="Black River">Black River</option>
        <option value="Flacq">Flacq</option>
        <option value="Grand Port">Grand Port</option>
        <option value="Moka">Moka</option>
        <option value="Pamplemousses">Pamplemousses</option>
        <option value="Plaines Wilhems">Plaines Wilhems</option>
        <option value="Port Louis">Port Louis</option>
        <option value="Rivière du Rempart">Rivière du Rempart</option>
        <option value="Savanne">Savanne</option>
        <option value="Rodrigues">Rodrigues</option>
      </select>
    </div>

    <div v-if="isBillingAddressEnabled" class="w-full">
      <label for="country" class="block text-sm font-medium mb-1">{{ $t('messages.billing.country') }}</label>
      <CountrySelect id="country" v-model="billing.country" :default-value="billing.country" @change="updateShippingLocation" autocomplete="country" />
    </div>

    <div v-if="isBillingAddressEnabled" class="w-full">
      <label for="zip" class="block text-sm font-medium mb-1">{{ $t('messages.billing.zip') }}</label>
      <input id="zip" v-model="billing.postcode" placeholder="00000" autocomplete="postal-code" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
    </div>

    <div v-if="isBillingAddressEnabled" class="w-full col-span-full">
      <label for="phone" class="block text-sm font-medium mb-1">{{ $t('messages.billing.phone') }}</label>
      <input id="phone" v-model="billing.phone" placeholder="+230 5xxx xxxx" autocomplete="tel" type="tel" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
    </div>
  </div>
</template>
