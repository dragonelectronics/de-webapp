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
        <label for="username" class="block text-sm font-medium mb-1">
          {{ $t('messages.account.username') }}
          <span class="ml-1 text-xs font-normal text-gray-400">({{ $t('messages.general.readOnly') }})</span>
        </label>
        <input id="username" v-model="customer.username" placeholder="johndoe" autocomplete="username" type="text" readonly class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed" />
      </div>

      <div class="w-full">
        <label for="email" class="block text-sm font-medium mb-1">{{ $t('messages.billing.email') }}</label>
        <input id="email" v-model="customer.email" placeholder="johndoe@email.com" autocomplete="email" type="email" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="nic" class="block text-sm font-medium mb-1">
          NIC / National ID
          <span v-if="nicLocked" class="ml-1 text-xs font-normal text-gray-400">({{ $t('messages.general.readOnly') }})</span>
        </label>
        <input
          id="nic"
          v-model="nicId"
          placeholder="Enter your NIC / National ID"
          type="text"
          :readonly="nicLocked"
          :class="nicLocked ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'bg-white focus:ring-2 focus:ring-primary focus:outline-none'"
          class="w-full px-3 py-2 border border-gray-300 rounded-md" />
      </div>

      <div class="w-full">
        <label for="gender" class="block text-sm font-medium mb-1">Gender</label>
        <select id="gender" v-model="gender" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white">
          <option value="" disabled>Select gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div class="w-full">
        <label for="dob" class="block text-sm font-medium mb-1">Date of Birth</label>
        <input id="dob" v-model="dob" type="date" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="fixed-phone" class="block text-sm font-medium mb-1">Fixed Line</label>
        <input id="fixed-phone" v-model="fixedPhone" placeholder="+230 XXX XXXX" autocomplete="tel" type="tel" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
      </div>

      <div class="w-full">
        <label for="profession" class="block text-sm font-medium mb-1">Profession</label>
        <input id="profession" v-model="profession" placeholder="e.g. Engineer" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white" />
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

type MetaEntry = { key: string; value: string };

function getMeta(key: string): string {
  const meta = (customer.value as unknown as { metaData?: MetaEntry[] })?.metaData;
  return meta?.find((m) => m.key === key)?.value ?? '';
}

const nicId = ref<string>(getMeta('billing_id_number'));
const gender = ref<string>(getMeta('gender'));
const dob = ref<string>(getMeta('dob'));
const fixedPhone = ref<string>(getMeta('fixed_line_phone'));
const profession = ref<string>(getMeta('profession'));

const nicLocked = computed<boolean>(() => !!getMeta('billing_id_number'));

async function saveChanges() {
  loading.value = true;
  button.value.text = t('messages.account.updating');

  const firstName = customer.value.firstName;
  const lastName = customer.value.lastName;

  const metaData = [
    { key: 'gender', value: gender.value },
    { key: 'dob', value: dob.value },
    { key: 'fixed_line_phone', value: fixedPhone.value },
    { key: 'profession', value: profession.value },
  ];

  if (!nicLocked.value) {
    metaData.push({ key: 'billing_id_number', value: nicId.value });
  }

  try {
    await GqlUpdateCustomer({ input: { id: viewer.value!.id, firstName, lastName, metaData } });
    button.value = { text: t('messages.account.updateSuccess'), color: 'bg-green-500' };
  } catch {
    button.value = { text: t('messages.account.failed'), color: 'bg-red-500' };
  }

  loading.value = false;

  setTimeout(() => {
    button.value = { text: t('messages.account.updateDetails'), color: 'bg-primary hover:bg-primary-dark' };
  }, 2000);
}
</script>
