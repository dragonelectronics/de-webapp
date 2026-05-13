<template>
  <div v-if="isVisible" class="rogers-capital-payment border border-gray-200 rounded-lg overflow-hidden mb-4">
    <!-- Payment Method Details -->
    <div class="payment-method-details p-4 bg-gray-50">
      <div class="payment-description mb-4">
        <div class="alert alert-info bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
          <p class="text-sm text-blue-800 mb-1"><strong>Note :</strong> Credit is subject to approval by Rogers Capital Finance Ltd.</p>
          <p class="text-sm text-blue-800">You will be redirected to Noula for OTP verification.</p>
        </div>
      </div>
      
      <!-- NIC Field -->
      <div class="form-group mb-4">
        <label for="rcf_nic" class="block text-sm font-medium text-gray-700 mb-2">
          National ID (NIC) <span class="text-red-500">*</span>
        </label>
        <input 
          id="rcf_nic"
          v-model="nic"
          type="text"
          placeholder="Enter your National ID"
          class="form-control w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
          :class="{ 'border-red-500 ring-red-500': nicError }"
          @input="validateNicField"
          @blur="validateNicField"
          required
        />
        <div v-if="nicError" class="text-red-500 text-sm mt-1">
          {{ nicError }}
        </div>
      </div>

      <!-- Phone Number Field -->
      <div class="form-group">
        <label for="rcf_phone" class="block text-sm font-medium text-gray-700 mb-2">
          Verification code will be sent to this phone number: <span class="text-red-500">*</span>
        </label>
        <input 
          id="rcf_phone"
          v-model="phone"
          type="tel"
          pattern="[0-9]{8}"
          placeholder="59876543"
          maxlength="8"
          class="form-control w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
          :class="{ 'border-red-500 ring-red-500': phoneError }"
          @input="validatePhoneNumber"
          @blur="validatePhoneNumber"
          required
        />
        <div v-if="phoneError" class="text-red-500 text-sm mt-1">
          {{ phoneError }}
        </div>
        <small class="block text-gray-500 text-xs mt-1">
          Enter your 8-digit mobile number starting with 5
        </small>
      </div>
      
      <!-- Error Messages -->
      <div v-if="errors.length > 0" class="alert alert-danger bg-red-50 border border-red-200 rounded-md p-3 mt-4">
        <ul class="mb-0 text-sm text-red-800">
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  selectedPaymentMethod: PaymentGateway | null;
  orderTotal: number;
}>();

const emits = defineEmits<{
  'update:phone': [value: string];
  'update:nic': [value: string];
  'validation-change': [isValid: boolean];
}>();

const { phone, nic, errors, validatePhone, validateNIC } = useRogersCapital();
const { customer } = useAuth();
const phoneError = ref('');
const nicError = ref('');

function nicFromCustomerMeta(): string {
  const meta = customer.value?.metaData;
  if (!meta?.length) return '';
  const row = meta.find((m) => m.key === 'billing_id_number' || m.key === '_billing_id_number' || m.key === 'nic');
  return row?.value?.trim() ?? '';
}

// Pre-populate phone + NIC from account when logged in (Customer fragment includes metaData)
onMounted(() => {
  if (customer.value?.billing?.phone) {
    let cleanPhone = customer.value.billing.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('230')) {
      cleanPhone = cleanPhone.slice(3);
    }
    if (cleanPhone.length === 8 && cleanPhone.startsWith('5')) {
      phone.value = cleanPhone;
    }
  }

  const savedNic = nicFromCustomerMeta();
  if (savedNic) {
    nic.value = savedNic;
  }

  validatePhoneNumber();
  validateNicField();
});

const paymentMethod = {
  id: 'rogers_capital',
  title: 'Rogers Capital Finance',
  enabled: true,
  minAmount: 1000
};

// Check if this payment component should be visible
const isVisible = computed(() => {
  return props.selectedPaymentMethod?.id === 'rogers_capital' && isAvailable.value;
});

// Check if payment method should be available based on order total
const isAvailable = computed(() => {
  return props.orderTotal >= paymentMethod.minAmount;
});

const emitValidation = () => {
  const phoneValid = !phoneError.value && phone.value.length === 8;
  const nicValid = !nicError.value && nic.value.trim().length > 0;
  emits('validation-change', phoneValid && nicValid);
};

const validatePhoneNumber = () => {
  phoneError.value = validatePhone(phone.value) || '';
  emits('update:phone', phone.value);
  emitValidation();
};

const validateNicField = () => {
  nicError.value = validateNIC(nic.value) || '';
  emits('update:nic', nic.value.trim());
  emitValidation();
};

watch(phone, () => validatePhoneNumber());
watch(nic, () => validateNicField());
</script>

<style lang="postcss" scoped>
.form-control:focus {
  outline: none;
}

.alert {
  @apply rounded-md;
}

.alert-info {
  @apply bg-blue-50 border-blue-200;
}

.alert-danger {
  @apply bg-red-50 border-red-200;
}
</style>
