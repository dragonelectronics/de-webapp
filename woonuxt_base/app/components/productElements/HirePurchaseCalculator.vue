<template>
  <div class="mb-6">
    <h3 class="text-lg font-semibold mb-4">Hire Purchase Options</h3>
    <div class="p-4 border rounded-lg" style="background-color: #F5F5F5;">
      <div class="space-y-4">
        <!-- Deposit Percentage Selection -->
        <div>
          <label for="deposit-percent" class="block text-sm font-medium text-gray-700 mb-2">
            Deposit Percentage
          </label>
          <select
            id="deposit-percent"
            v-model="selectedDepositPercent"
            @change="calculatePayments"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent">
            <option v-for="option in depositOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </div>

        <!-- Installment Period Selection -->
        <div>
          <label for="installment-period" class="block text-sm font-medium text-gray-700 mb-2">
            Payment Period
          </label>
          <select
            id="installment-period"
            v-model="selectedPeriod"
            @change="calculatePayments"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent">
            <option v-for="option in periodOptions" :key="option.months" :value="option.rate">
              {{ option.label }}
            </option>
          </select>
        </div>

        <!-- Payment Breakdown -->
        <div class="bg-white p-4 rounded border">
          <h4 class="font-medium mb-3">Payment Breakdown:</h4>
          <div class="space-y-2">
            <div class="flex justify-between items-center pb-2 border-b">
              <span class="text-sm text-gray-600">Total Price:</span>
              <span class="font-semibold">{{ formatPrice(totalPrice) }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-gray-600">Deposit ({{ (selectedDepositPercent * 100).toFixed(0) }}%):</span>
              <span class="font-semibold text-accent">{{ formatPrice(calculatedDeposit) }}</span>
            </div>
            <div class="flex justify-between items-center pt-2 border-t">
              <span class="text-sm text-gray-600">Monthly Payment:</span>
              <span class="font-semibold text-lg text-accent">{{ formatPrice(monthlyPayment) }}</span>
            </div>
            <div class="flex justify-between items-center text-xs text-gray-500">
              <span>Total Amount Payable:</span>
              <span>{{ formatPrice(totalPayable) }}</span>
            </div>
          </div>
        </div>

        <!-- Additional Info -->
        <div class="text-xs text-gray-500 mt-2">
          <p>*APR as from 15% | Subject to approval by Rogers Capital</p>
          <p>* Terms and conditions apply</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  totalPrice: number;
  isEOLProduct?: boolean; // For End of Life products (Mobile/Laptop)
}

const props = withDefaults(defineProps<Props>(), {
  isEOLProduct: false
});

// Deposit percentage options
const depositOptions = [
  { value: 0.1, label: '10% Deposit' },
  { value: 0.2, label: '20% Deposit' },
  { value: 0.3, label: '30% Deposit' },
];

// Period options with their corresponding monthly rate multipliers
// These rates represent the monthly payment factor
const periodOptions = [
  { months: 6, rate: 0.175, label: '6 Months' },
  { months: 12, rate: 0.095, label: '12 Months' },
  { months: 18, rate: 0.067, label: '18 Months' },
  { months: 24, rate: 0.053, label: '24 Months' },
  { months: 30, rate: 0.044, label: '30 Months' },
  { months: 36, rate: 0.038, label: '36 Months' },
];

const selectedDepositPercent = ref(0.1); // Default 10%
const selectedPeriod = ref(0.095); // Default 12 months

const calculatedDeposit = ref(0);
const monthlyPayment = ref(0);
const totalPayable = ref(0);

// Calculate payments based on selected options
const calculatePayments = () => {
  const price = props.totalPrice;
  const percent = selectedDepositPercent.value;
  const period = selectedPeriod.value;

  // Calculate deposit
  let deposit = Math.round(price * percent);

  // Special handling for EOL products with 10% deposit
  if (props.isEOLProduct && percent === 0.1) {
    deposit = Math.round(deposit / 10) * 10;
  }

  // Calculate monthly installment
  const remainingAmount = price - deposit;
  const monthly = Math.round(remainingAmount * period);

  calculatedDeposit.value = deposit;
  monthlyPayment.value = monthly;
  
  // Calculate total payable (deposit + all monthly payments)
  const selectedPeriodOption = periodOptions.find(opt => opt.rate === period);
  const numberOfMonths = selectedPeriodOption?.months || 12;
  totalPayable.value = deposit + (monthly * numberOfMonths);
};

// Format price for display
const formatPrice = (price: number) => {
  return `Rs ${price.toLocaleString()}`;
};

// Calculate on mount and when totalPrice changes
watch(() => props.totalPrice, () => {
  calculatePayments();
}, { immediate: true });
</script>

<style scoped>
select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
}
</style>

