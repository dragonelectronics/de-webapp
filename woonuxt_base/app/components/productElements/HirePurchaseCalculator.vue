<template>
  <div class="mb-6">
    <div 
      @click="isExpanded = !isExpanded"
      class="flex items-center justify-between cursor-pointer mb-4 hover:opacity-70 transition-opacity">
      <div class="flex items-center gap-2">
        <svg class="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
        <h3 class="text-lg font-semibold">Hire Purchase Calculator</h3>
      </div>
      <svg 
        :class="['w-5 h-5 transition-transform duration-300', { 'rotate-180': isExpanded }]"
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
    
    <Transition
      name="collapse"
      @enter="onEnter"
      @after-enter="onAfterEnter"
      @leave="onLeave"
      @after-leave="onAfterLeave">
      <div v-show="isExpanded" class="overflow-hidden">
        <div class="p-4 border rounded-lg" style="background-color: #F5F5F5;">
          <div class="space-y-4">
            <!-- Deposit Percentage Selection -->
            <div>
              <label for="deposit-percent" class="block text-sm font-medium text-gray-700 mb-2">
                Percentage Deposit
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
                <option v-for="option in availablePeriodOptions" :key="option.months" :value="option.rate">
                  {{ option.label }}
                </option>
              </select>
            </div>

            <!-- Payment Breakdown -->
            <div class="bg-white p-4 rounded border">
              <h4 class="font-medium mb-3">Payment Breakdown:</h4>
              <div class="space-y-2">
                <div class="flex justify-between items-center pb-2 border-b">
                  <span class="text-sm text-gray-600">Price:</span>
                  <span class="font-semibold">{{ formatPrice(totalPrice) }}</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-600">Deposit [{{ (selectedDepositPercent * 100).toFixed(0) }}%]:</span>
                  <span class="font-semibold text-accent">{{ formatPrice(calculatedDeposit) }}</span>
                </div>
                <div class="flex justify-between items-center pt-2 border-t">
                  <span class="text-sm text-gray-600">Monthly Instalment:</span>
                  <span class="font-semibold text-lg text-accent">{{ formatPrice(monthlyPayment) }}</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-600">Charges:</span>
                  <span class="font-semibold text-gray-700">{{ formatPrice(totalCharges) }}</span>
                </div>
                <div class="flex justify-between items-center pt-2 border-t">
                  <span class="text-sm font-bold text-gray-900">Total Credit Price:</span>
                  <span class="text-lg font-bold text-gray-900">{{ formatPrice(totalPayable) }}</span>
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
    </Transition>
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
  { value: 0, label: 'Zero Deposit' },
  { value: 0.1, label: '10% Deposit' },
  { value: 0.2, label: '20% Deposit' },
  { value: 0.3, label: '30% Deposit' },
  { value: 0.4, label: '40% Deposit' },
  { value: 0.5, label: '50% Deposit' },
  { value: 0.6, label: '60% Deposit' },
  { value: 0.7, label: '70% Deposit' },
  { value: 0.75, label: '75% Deposit' },
];

// Period options with their corresponding monthly rate multipliers
// These rates represent the monthly payment factor
const periodOptions = [
  { months: 6, rate: 0.17403, label: '6 Months' },
  { months: 12, rate: 0.09026, label: '12 Months' },
  { months: 18, rate: 0.06237, label: '18 Months' },
  { months: 24, rate: 0.04849, label: '24 Months' },
  { months: 30, rate: 0.04017, label: '30 Months' },
  { months: 36, rate: 0.03466, label: '36 Months' },
  { months: 48, rate: 0.02783, label: '48 Months' },
];

const isExpanded = ref(false); // Start collapsed by default

const selectedDepositPercent = ref(0); // Default Zero Deposit
const selectedPeriod = ref(0.02783); // Default 48 months

const calculatedDeposit = ref(0);
const monthlyPayment = ref(0);
const totalPayable = ref(0);
const totalCharges = ref(0);

// Filter period options based on minimum monthly payment of Rs 100
const availablePeriodOptions = computed(() => {
  const price = props.totalPrice;
  const percent = selectedDepositPercent.value;
  
  // Calculate deposit
  let deposit = Math.round(price * percent);
  if (props.isEOLProduct && percent === 0.1) {
    deposit = Math.round(deposit / 10) * 10;
  }
  
  const remainingAmount = price - deposit;
  
  // Filter options where monthly payment >= 100
  return periodOptions.filter(option => {
    const monthly = Math.round(remainingAmount * option.rate);
    return monthly >= 100;
  });
});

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
  
  // Calculate total charges/interest (total payable - original price)
  totalCharges.value = totalPayable.value - price;
};

// Format price for display
const formatPrice = (price: number) => {
  return `Rs ${price.toLocaleString()}`;
};

// Watch for deposit changes and ensure selected period is valid
watch([selectedDepositPercent, () => props.totalPrice], () => {
  // Check if current selected period is still available
  const isCurrentPeriodAvailable = availablePeriodOptions.value.some(
    option => option.rate === selectedPeriod.value
  );
  
  // If not available, select the first available option
  if (!isCurrentPeriodAvailable && availablePeriodOptions.value.length > 0) {
    selectedPeriod.value = availablePeriodOptions.value[0].rate;
  }
  
  calculatePayments();
}, { immediate: true });

// Transition handlers for smooth collapse/expand
const onEnter = (el: Element) => {
  const element = el as HTMLElement;
  element.style.height = '0';
  element.style.transition = 'height 0.3s ease';
  requestAnimationFrame(() => {
    element.style.height = element.scrollHeight + 'px';
  });
};

const onAfterEnter = (el: Element) => {
  const element = el as HTMLElement;
  element.style.height = 'auto';
};

const onLeave = (el: Element) => {
  const element = el as HTMLElement;
  element.style.height = element.scrollHeight + 'px';
  element.style.transition = 'height 0.3s ease';
  requestAnimationFrame(() => {
    element.style.height = '0';
  });
};

const onAfterLeave = (el: Element) => {
  const element = el as HTMLElement;
  element.style.height = 'auto';
};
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

