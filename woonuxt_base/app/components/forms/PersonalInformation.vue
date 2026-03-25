<template>
  <form v-if="customer" class="bg-white rounded-lg border shadow-sm" @submit.prevent="saveChanges">
    <div class="p-6 border-b">
      <h3 class="text-lg font-semibold flex items-center gap-2">
        <Icon name="ion:person" class="w-5 h-5 text-primary" />
        {{ $t('messages.account.personalInfo') }}
      </h3>
    </div>

    <div class="grid gap-4 p-6 md:grid-cols-2">
      <div class="w-full">
        <label for="first-name" class="block text-sm font-medium mb-1">{{ $t('messages.billing.firstName') }}</label>
        <input id="first-name" v-model="customer.firstName" placeholder="John" autocomplete="given-name" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="last-name" class="block text-sm font-medium mb-1">{{ $t('messages.billing.lastName') }}</label>
        <input id="last-name" v-model="customer.lastName" placeholder="Doe" autocomplete="family-name" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="username" class="block text-sm font-medium mb-1">{{ $t('messages.account.username') }} ({{ $t('messages.general.readOnly') }})</label>
        <input id="username" v-model="customer.username" placeholder="johndoe" autocomplete="username" type="text" readonly class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed" />
      </div>

      <div class="w-full">
        <label for="email" class="block text-sm font-medium mb-1">{{ $t('messages.billing.email') }}</label>
        <input id="email" v-model="customer.email" placeholder="johndoe@email.com" autocomplete="email" type="email" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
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

async function saveChanges() {
  loading.value = true;
  button.value.text = t('messages.account.updating');
  const firstName = customer.value.firstName;
  const lastName = customer.value.lastName;
  try {
    const { updateCustomer } = await GqlUpdateCustomer({ input: { id: viewer.value.id, firstName, lastName } });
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
