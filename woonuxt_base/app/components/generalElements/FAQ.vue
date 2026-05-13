<script setup lang="ts">
// FAQ Item interface
interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

// Props
const props = withDefaults(defineProps<{
  title?: string;
  maxItems?: number;
  showCategories?: boolean;
  showSearch?: boolean;
  category?: string;
}>(), {
  title: 'Frequently Asked Questions',
  maxItems: undefined,
  showCategories: false,
  showSearch: true,
  category: undefined,
});

// FAQ state
const openItems = ref<Set<string>>(new Set());
const searchQuery = ref('');

// FAQ data
const faqData = ref<FAQItem[]>([
  // Why Choose Us?
  {
    id: '1',
    question: 'The Dragon Electronics difference',
    answer: 'At Dragon Electronics, we care for our customers and believe that every purchase is part of an emotional journey. We have a readily available Customer Relationship Team to assist you with any query. Our dedicated service centre team is born ready to assist you with your spare parts needs. Got a broken-down appliance? No worries, our after-sales support team is within the reach of one phone call, and we always aim for fast repairs.',
    category: 'Why Choose Us?'
  },
  {
    id: '2',
    question: 'Are you an authorised distributor of the brands you sell?',
    answer: 'Yes. We are the sole authorised representative of LG, Ariston, TurboAir, and Ufesa in Mauritius. All our products are 100% genuine and sourced directly from the manufacturers.',
    category: 'Why Choose Us?'
  },
  {
    id: '3',
    question: 'Do you carry spare parts?',
    answer: 'Yes. We maintain 99% spare parts availability to ensure fast repair times and minimal inconvenience for our customers.',
    category: 'Why Choose Us?'
  },
  // After Sales Support
  {
    id: '4',
    question: 'Where is your service centre located?',
    answer: 'Our Service Centre is based at our head office, Dragon House. Please visit our <a href="/contact">Contact page</a> for the exact location and directions.',
    category: 'After Sales Support'
  },
  {
    id: '5',
    question: 'How long does a repair usually take?',
    answer: 'Repair times vary depending on the complexity of the issue and parts availability. Please <a href="https://api.whatsapp.com/send/?phone=23059611888&text&type=phone_number&app_absent=0">contact our service centre</a> for an estimated timeline for your specific repair.',
    category: 'After Sales Support'
  },
  // Delivery and Shipping
  {
    id: '6',
    question: 'Do you install appliances after delivery?',
    answer: 'Yes, we offer professional installation services for appliances. Installation options and fees will be communicated during the purchase process.',
    category: 'Delivery & Shipping'
  },
  // Order and Payment
  {
    id: '7',
    question: 'What payment method do you accept?',
    answer: 'We accept multiple payment methods both online and in-store. You can pay via Juice, Internet Banking [SBM and MCB], as well as credit facilities through Rogers Capital. For more details, please <a href="https://api.whatsapp.com/send/?phone=23052881888&text&type=phone_number&app_absent=0"> Customer Relationship Team</a>.',
    category: 'Order & Payment'
  },
  // Return and Exchange
  {
    id: '8',
    question: 'What is your return policy?',
    answer: 'We have a comprehensive returns policy in place. Please <a href="https://api.whatsapp.com/send/?phone=23052881888&text&type=phone_number&app_absent=0">contact our Customer Relationship Team</a> for specific details regarding returns and exchanges.',
    category: 'Return & Exchange'
  },
  // Warranty
  {
    id: '9',
    question: 'Do your products come with a warranty?',
    answer: 'Absolutely. All products are covered by an official manufacturer\'s warranty, honoured locally through our certified service centre. Warranty periods vary by product category.',
    category: 'Warranty'
  },
  // Customer Support
  {
    id: '10',
    question: 'How can I contact you?',
    answer: 'You can reach us through our <a href="/contact">Contact Us page</a>, by phone, email, or by visiting our <a href="/contact">Contact page</a> for store locations across Mauritius.',
    category: 'Customer Support'
  },
  {
    id: '11',
    question: 'Where are your Shops located?',
    answer: 'We operate multiple Shops across Mauritius. Visit our <a href="/contact">Contact page</a> to find the nearest location.',
    category: 'Customer Support'
  },
  {
    id: '12',
    question: 'Can I get advice before purchasing a product?',
    answer: 'Of course. We have a Customer Relationship Team to help you choose the right product for your needs. Feel free to <a href="https://api.whatsapp.com/send/?phone=23052881888&text&type=phone_number&app_absent=0">contact us</a> for a personalised recommendation.',
    category: 'Customer Support'
  },
  // Urgent Repair
  {
    id: '13',
    question: 'I need an urgent repair. What should I do?',
    answer: '<a href="https://api.whatsapp.com/send/?phone=23059611888&text&type=phone_number&app_absent=0">Contact our service centre</a> directly for urgent repair requests. We will do our best to accommodate emergency situations, subject to technician availability and parts stock.',
    category: 'Urgent Repair'
  },
  // Business and Corporate
  {
    id: '14',
    question: 'Why work with us?',
    answer: 'You can trust us to complete your projects according to expectations. We have a proven track record of delivering quality appliance and electronics solutions for businesses.',
    category: 'Business & Corporate'
  },
  {
    id: '15',
    question: 'Do you offer solutions for businesses and corporate clients?',
    answer: 'Yes. We provide tailored appliance and electronics solutions for B2B projects across Mauritius.',
    category: 'Business & Corporate'
  },
  {
    id: '16',
    question: 'Do you provide dedicated after-sales support for corporate clients?',
    answer: 'Yes. Corporate clients benefit from access to genuine spare parts, and ongoing technical support through our service centre.',
    category: 'Business & Corporate'
  },
  {
    id: '17',
    question: 'Who should I contact for business enquiries?',
    answer: 'For business and corporate enquiries, please <a href="/contact">contact our B2B team</a> via phone, email or the website contact form.',
    category: 'Business & Corporate'
  },
  // Operating Hours
  {
    id: '18',
    question: 'What are your operating hours?',
    answer: 'Operating hours vary by location. Please visit our <a href="/contact">Contact page</a> for specific hours for each Shops, Service Centre and Warehouse.',
    category: 'Operating Hours'
  },
  // Career and Opportunity
  {
    id: '19',
    question: 'Are you ready to be part of Dragon Electronics\' team?',
    answer: 'We\'re always looking for talented individuals to join our team. Please visit our <a href="/careers">Careers page</a> or <a href="https://api.whatsapp.com/send/?phone=23059193978&text&type=phone_number&app_absent=0">contact our HR department</a> for current opportunities.',
    category: 'Career & Opportunity'
  }
]);

// Computed properties
const categories = computed(() => {
  const cats = new Set(faqData.value.map(item => item.category).filter(Boolean));
  return Array.from(cats) as string[];
});

const filteredFAQs = computed(() => {
  let items = faqData.value;

  // Filter by category prop (for section-specific FAQs)
  if (props.category) {
    items = items.filter(item => item.category === props.category);
  }

  // Filter by search query
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    items = items.filter(item =>
      item.question.toLowerCase().includes(query) ||
      item.answer.toLowerCase().includes(query)
    );
  }

  // Filter by selected category if showCategories is true and a category is selected
  if (props.showCategories && selectedCategory.value) {
    items = items.filter(item => item.category === selectedCategory.value);
  }

  // Limit items if maxItems is specified
  if (props.maxItems && props.maxItems > 0) {
    items = items.slice(0, props.maxItems);
  }

  return items;
});

const selectedCategory = ref<string>('');

// Methods
const toggleItem = (itemId: string) => {
  const newOpenItems = new Set(openItems.value);
  if (newOpenItems.has(itemId)) {
    newOpenItems.delete(itemId);
  } else {
    newOpenItems.add(itemId);
  }
  openItems.value = newOpenItems;
};

const isItemOpen = (itemId: string) => {
  return openItems.value.has(itemId);
};

const clearSearch = () => {
  searchQuery.value = '';
};

const selectCategory = (category: string) => {
  selectedCategory.value = selectedCategory.value === category ? '' : category;
};
</script>

<template>
  <div class="faq-section bg-white rounded-lg shadow-sm w-3/4">
    <!-- Header -->
    <div class="px-6 py-8 border-b border-gray-200">
      <h2 class="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
        {{ title }}
      </h2>

      <!-- Search -->
      <div v-if="showSearch" class="relative w-full max-w-2xl">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search FAQs..."
          class="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          aria-label="Search FAQs"
        />
        <Icon
          name="ion:search"
          class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5"
        />
        <button
          v-if="searchQuery"
          @click="clearSearch"
          class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          aria-label="Clear search"
        >
          <Icon name="ion:close" class="w-5 h-5" />
        </button>
      </div>

      <!-- Categories -->
      <div v-if="showCategories && categories.length > 0" class="flex flex-wrap gap-2 mt-4">
        <button
          v-for="category in categories"
          :key="category"
          @click="selectCategory(category)"
          :class="[
            'px-3 py-1 text-sm rounded-full border transition-colors duration-200',
            selectedCategory === category
              ? 'bg-primary text-white border-primary'
              : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
          ]"
        >
          {{ category }}
        </button>
      </div>
    </div>

    <!-- FAQ Items -->
    <div class="divide-y divide-gray-200">
      <div
        v-for="item in filteredFAQs"
        :key="item.id"
        class="faq-item"
      >
        <button
          @click="toggleItem(item.id)"
          class="w-full px-6 py-6 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200"
          :aria-expanded="isItemOpen(item.id)"
          :aria-controls="`faq-answer-${item.id}`"
        >
          <div class="flex-1">
            <h3 class="text-lg font-medium text-gray-900">
              {{ item.question }}
            </h3>
          </div>
          <Icon
            :name="isItemOpen(item.id) ? 'ion:chevron-up' : 'ion:chevron-down'"
            class="w-5 h-5 text-gray-500 flex-shrink-0 transition-transform duration-200 ml-4"
            :class="{ 'transform rotate-180': isItemOpen(item.id) }"
          />
        </button>

        <Transition
          enter-active-class="transition-all duration-300 ease-in-out"
          enter-from-class="max-h-0 opacity-0"
          enter-to-class="max-h-screen opacity-100"
          leave-active-class="transition-all duration-300 ease-in-out"
          leave-from-class="max-h-screen opacity-100"
          leave-to-class="max-h-0 opacity-0"
        >
          <div
            v-show="isItemOpen(item.id)"
            :id="`faq-answer-${item.id}`"
            class="px-6 pb-6 w-full"
          >
            <div class="text-gray-700 leading-relaxed pl-4 border-l-4 border-primary/20 faq-answer" v-html="item.answer"></div>
          </div>
        </Transition>
      </div>
    </div>

    <!-- No results message -->
    <div v-if="filteredFAQs.length === 0" class="px-6 py-12 text-center">
      <Icon name="ion:help-circle-outline" class="w-12 h-12 text-gray-400 mx-auto mb-4" />
      <p class="text-gray-600 mb-2">No FAQs found matching your search.</p>
      <button
        @click="clearSearch"
        class="text-primary hover:text-primary-dark font-medium"
      >
        Clear search and try again
      </button>
    </div>

  </div>
</template>

<style scoped lang="postcss">
.faq-section {
  @apply max-w-4xl mx-auto;
}

/* Links in FAQ answers */
.faq-answer :deep(a) {
  @apply text-primary hover:text-primary-dark font-medium underline;
}

/* Custom scrollbar for webkit browsers */
.faq-item::-webkit-scrollbar {
  width: 4px;
}

.faq-item::-webkit-scrollbar-track {
  @apply bg-gray-100;
}

.faq-item::-webkit-scrollbar-thumb {
  @apply bg-gray-300 rounded-full;
}

.faq-item::-webkit-scrollbar-thumb:hover {
  @apply bg-gray-400;
}
</style>
