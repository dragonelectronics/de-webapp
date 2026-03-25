<template>
  <form class="bg-white rounded-lg border shadow-sm" @submit.prevent="saveChanges">
    <!-- Billing Section -->
    <div class="p-6 border-b">
      <h3 class="text-lg font-semibold flex items-center gap-2">
        <Icon name="ion:card" class="w-5 h-5 text-primary" />
        {{ $t('messages.billing.billing') }}
      </h3>
    </div>

    <div class="grid p-6 gap-4 md:grid-cols-2">
      <div class="w-full">
        <label for="billing-first-name" class="block text-sm font-medium mb-1">{{ $t('messages.billing.firstName') }}</label>
        <input id="billing-first-name" v-model="customer.billing.firstName" placeholder="John" autocomplete="given-name" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="billing-last-name" class="block text-sm font-medium mb-1">{{ $t('messages.billing.lastName') }}</label>
        <input id="billing-last-name" v-model="customer.billing.lastName" placeholder="Doe" autocomplete="family-name" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="billing-phone" class="block text-sm font-medium mb-1">{{ $t('messages.billing.phone') }}</label>
        <input id="billing-phone" v-model="customer.billing.phone" placeholder="+230 5xxx xxxx" autocomplete="tel" type="tel" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <!-- Company Information Subsection -->
      <div class="w-full md:col-span-2 border-t pt-4 mt-2">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">{{ $t('messages.billing.companyInfo') }} ({{ $t('messages.general.optional') }})</p>
        <div class="grid gap-4 md:grid-cols-3">
          <div class="w-full">
            <label for="billing-company" class="block text-sm font-medium mb-1">{{ $t('messages.billing.companyName') }}</label>
            <input id="billing-company" v-model="customer.billing.company" placeholder="Company Name" autocomplete="organization" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
          </div>
          <div class="w-full">
            <label for="billing-vat" class="block text-sm font-medium mb-1">{{ $t('messages.billing.vatNo') }}</label>
            <input id="billing-vat" v-model="customer.billing.vatNumber" placeholder="VAT12345678" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
          </div>
          <div class="w-full">
            <label for="billing-brn" class="block text-sm font-medium mb-1">{{ $t('messages.billing.brn') }}</label>
            <input id="billing-brn" v-model="customer.billing.brn" placeholder="BRN12345678" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
          </div>
        </div>
      </div>

      <div class="w-full">
        <label for="billing-address" class="block text-sm font-medium mb-1">{{ $t('messages.billing.address1') }}</label>
        <input id="billing-address" v-model="customer.billing.address1" placeholder="123 Main St" autocomplete="address-line1" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="billing-address-2" class="block text-sm font-medium mb-1">{{ $t('messages.billing.address2') }} ({{ $t('messages.general.optional') }})</label>
        <input id="billing-address-2" v-model="customer.billing.address2" placeholder="Apartment, studio, or floor" autocomplete="address-line2" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="billing-city" class="block text-sm font-medium mb-1">{{ $t('messages.billing.city') }}</label>
        <input id="billing-city" v-model="customer.billing.city" placeholder="City / Town" autocomplete="address-level2" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="billing-state" class="block text-sm font-medium mb-1">{{ $t('messages.billing.state') }}</label>
        <select id="billing-state" v-model="customer.billing.state" autocomplete="address-level1" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white">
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

      <div class="w-full">
        <label for="billing-country" class="block text-sm font-medium mb-1">{{ $t('messages.billing.country') }}</label>
        <CountrySelect id="billing-country" v-model="customer.billing.country" :default-value="customer.billing.country" />
      </div>

      <div class="w-full">
        <label for="billing-zip" class="block text-sm font-medium mb-1">{{ $t('messages.billing.zip') }}</label>
        <input id="billing-zip" v-model="customer.billing.postcode" placeholder="00000" autocomplete="postal-code" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full md:col-span-2">
        <label for="billing-email" class="block text-sm font-medium mb-1">{{ $t('messages.billing.email') }}</label>
        <input id="billing-email" v-model="customer.billing.email" placeholder="johndoe@email.com" autocomplete="email" type="email" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>
    </div>

    <!-- Shipping Section -->
    <div class="p-6 border-t border-b">
      <h3 class="text-lg font-semibold flex items-center gap-2">
        <Icon name="ion:location" class="w-5 h-5 text-primary" />
        {{ $t('messages.general.shipping') }}
      </h3>
    </div>

    <div class="grid p-6 gap-4 md:grid-cols-2">
      <div class="w-full">
        <label for="shipping-first-name" class="block text-sm font-medium mb-1">{{ $t('messages.billing.firstName') }}</label>
        <input id="shipping-first-name" v-model="customer.shipping.firstName" placeholder="John" autocomplete="given-name" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="shipping-last-name" class="block text-sm font-medium mb-1">{{ $t('messages.billing.lastName') }}</label>
        <input id="shipping-last-name" v-model="customer.shipping.lastName" placeholder="Doe" autocomplete="family-name" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="shipping-phone" class="block text-sm font-medium mb-1">{{ $t('messages.billing.phone') }}</label>
        <input id="shipping-phone" v-model="customer.shipping.phone" placeholder="+230 5xxx xxxx" autocomplete="tel" type="tel" required class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <!-- Company Information Subsection -->
      <div class="w-full md:col-span-2 border-t pt-4 mt-2">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">{{ $t('messages.billing.companyInfo') }} ({{ $t('messages.general.optional') }})</p>
        <div class="grid gap-4 md:grid-cols-3">
          <div class="w-full">
            <label for="shipping-company" class="block text-sm font-medium mb-1">{{ $t('messages.billing.companyName') }}</label>
            <input id="shipping-company" v-model="customer.shipping.company" placeholder="Company Name" autocomplete="organization" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
          </div>
          <div class="w-full">
            <label for="shipping-vat" class="block text-sm font-medium mb-1">{{ $t('messages.billing.vatNo') }}</label>
            <input id="shipping-vat" v-model="customer.shipping.vatNumber" placeholder="VAT12345678" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
          </div>
          <div class="w-full">
            <label for="shipping-brn" class="block text-sm font-medium mb-1">{{ $t('messages.billing.brn') }}</label>
            <input id="shipping-brn" v-model="customer.shipping.brn" placeholder="BRN12345678" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
          </div>
        </div>
      </div>

      <div class="w-full">
        <label for="shipping-address" class="block text-sm font-medium mb-1">{{ $t('messages.billing.address1') }}</label>
        <input id="shipping-address" v-model="customer.shipping.address1" placeholder="123 Main St" autocomplete="address-line1" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="shipping-address-2" class="block text-sm font-medium mb-1">{{ $t('messages.billing.address2') }} ({{ $t('messages.general.optional') }})</label>
        <input id="shipping-address-2" v-model="customer.shipping.address2" placeholder="Apartment, studio, or floor" autocomplete="address-line2" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="shipping-city" class="block text-sm font-medium mb-1">{{ $t('messages.billing.city') }}</label>
        <input id="shipping-city" v-model="customer.shipping.city" placeholder="City / Town" autocomplete="address-level2" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="shipping-state" class="block text-sm font-medium mb-1">{{ $t('messages.billing.state') }}</label>
        <select id="shipping-state" v-model="customer.shipping.state" autocomplete="address-level1" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white">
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

      <div class="w-full">
        <label for="shipping-country" class="block text-sm font-medium mb-1">{{ $t('messages.billing.country') }}</label>
        <CountrySelect id="shipping-country" v-model="customer.shipping.country" :default-value="customer.shipping?.country" />
      </div>

      <div class="w-full">
        <label for="shipping-zip" class="block text-sm font-medium mb-1">{{ $t('messages.billing.zip') }}</label>
        <input id="shipping-zip" v-model="customer.shipping.postcode" placeholder="00000" autocomplete="postal-code" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>
    </div>

    <div class="bg-white backdrop-blur-sm bg-opacity-75 border-t p-4 sticky bottom-0 rounded-b-lg">
      <button
        class="rounded-md flex font-semibold ml-auto text-white py-2 px-6 gap-4 items-center disabled:bg-gray-400 disabled:cursor-not-allowed"
        :class="button.color"
        :disabled="loading">
        <LoadingIcon v-if="loading" color="#fff" size="20" />
        <span>{{ button.text }}</span>
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
const { viewer, customer } = useAuth();
const { t } = useI18n();

const loading = ref<boolean>(false);
const button = ref<{ text: string; color: string }>({ text: t('messages.account.updateDetails'), color: 'bg-primary hover:bg-primary-dark' });

async function saveChanges(): Promise<void> {
  loading.value = true;
  button.value.text = t('messages.account.updating');
  const shipping = customer.value.shipping;
  const billing = customer.value.billing;

  try {
    const { updateCustomer } = await GqlUpdateCustomer({ input: { id: viewer.value.id, shipping, billing } });
    if (updateCustomer) button.value = { text: t('messages.account.updateSuccess'), color: 'bg-green-500' };
  } catch (error) {
    button.value = { text: t('messages.account.failed'), color: 'bg-red-500' };
  }

  loading.value = false;

  setTimeout(() => {
    button.value = { text: t('messages.account.updateDetails'), color: 'bg-primary hover:bg-primary-dark' };
  }, 2000);
}
</script>
