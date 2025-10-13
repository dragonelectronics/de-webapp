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
}>(), {
  title: 'Frequently Asked Questions',
  maxItems: undefined,
  showCategories: false,
  showSearch: true,
});

// FAQ state
const openItems = ref<Set<string>>(new Set());
const searchQuery = ref('');

// Placeholder FAQ data
const faqData = ref<FAQItem[]>([
  {
    id: '1',
    question: 'What are your delivery options?',
    answer: 'We offer standard delivery (3-5 business days), express delivery (1-2 business days), and same-day delivery for orders placed before 12 PM in select areas.',
    category: 'Delivery & Shipping'
  },
  {
    id: '2',
    question: 'How can I track my order?',
    answer: 'Once your order is shipped, you will receive a tracking number via email. You can also track your order by logging into your account and viewing your order history.',
    category: 'Orders'
  },
  {
    id: '3',
    question: 'What is your return policy?',
    answer: 'We offer a 30-day return policy for most items. Products must be in their original condition and packaging. Some items like personalized products may not be eligible for return.',
    category: 'Returns'
  },
  {
    id: '4',
    question: 'Do you offer warranty on products?',
    answer: 'Yes, most of our products come with manufacturer warranties ranging from 1-5 years depending on the product. Extended warranty options are also available for purchase.',
    category: 'Warranty'
  },
  {
    id: '5',
    question: 'How do I contact customer support?',
    answer: 'You can reach our customer support team through our contact page, email at support@dragonelectronics.com, or by calling our hotline at 1-800-DRAGON-1 during business hours.',
    category: 'Support'
  },
  {
    id: '6',
    question: 'Are there any installation services available?',
    answer: 'Yes, we offer professional installation services for major appliances and electronics. Installation fees vary by product and are calculated at checkout.',
    category: 'Services'
  },
  {
    id: '7',
    question: 'Do you price match competitors?',
    answer: 'We offer a price match guarantee on identical items from authorized retailers. Bring proof of the lower price, and we\'ll match it plus give you an additional 10% discount.',
    category: 'Pricing'
  },
  {
    id: '8',
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit cards, debit cards, PayPal, Apple Pay, Google Pay, and financing through our partners. We also accept cash for in-store purchases.',
    category: 'Payment'
  }
]);

// Computed properties
const categories = computed(() => {
  const cats = new Set(faqData.value.map(item => item.category).filter(Boolean));
  return Array.from(cats) as string[];
});

const filteredFAQs = computed(() => {
  let items = faqData.value;

  // Filter by search query
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    items = items.filter(item =>
      item.question.toLowerCase().includes(query) ||
      item.answer.toLowerCase().includes(query)
    );
  }

  // Filter by category if showCategories is true and a category is selected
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
            <div class="text-gray-700 leading-relaxed pl-4 border-l-4 border-primary/20">
              {{ item.answer }}
            </div>
            <div v-if="item.category" class="mt-3 text-sm text-gray-500">
              Category: {{ item.category }}
            </div>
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

    <!-- Footer message -->
    <div v-if="filteredFAQs.length > 0" class="px-6 py-6 bg-gray-50 rounded-b-lg">
      <p class="text-sm text-gray-600 text-center">
        Can't find what you're looking for?
        <NuxtLink to="/contact" class="text-primary hover:text-primary-dark font-medium">
          Contact our customer relationship team
        </NuxtLink>
      </p>
    </div>
  </div>
  <div class="w-1/4">
 <img src="/images/banners/whatsappUScrt.png" alt="FAQ Image" class="max-h-[512px] object-cover flex justify-center items-center">
  </div>
</template>

<style scoped lang="postcss">
.faq-section {
  @apply max-w-4xl mx-auto;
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
