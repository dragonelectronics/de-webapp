<script setup lang="ts">
import { useSchemaOrg, defineWebPage, defineQuestion } from '#imports';

const { baseUrl } = useAppConfig();

useSeoMeta({
  title: 'Frequently Asked Questions',
  ogUrl: `${baseUrl}/faq`,
  description: 'Find answers to common questions about our products, delivery, returns, and services at Dragon Electronics.',
  ogTitle: 'Frequently Asked Questions',
  ogDescription: 'Find answers to common questions about our products, delivery, returns, and services at Dragon Electronics.',
  twitterCard: 'summary_large_image',
});
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/faq` }],
});

useSchemaOrg([
  defineWebPage({ '@type': 'FAQPage' }),
  defineQuestion({ name: 'The Dragon Electronics difference', acceptedAnswer: 'At Dragon Electronics, we care for our customers and believe that every purchase is part of an emotional journey. We have a readily available Customer Relationship Team to assist you with any query.' }),
  defineQuestion({ name: 'Are you an authorised distributor of the brands you sell?', acceptedAnswer: 'Yes. We are the sole authorised representative of LG, Ariston, TurboAir, and Ufesa in Mauritius. All our products are 100% genuine and sourced directly from the manufacturers.' }),
  defineQuestion({ name: 'Do you carry spare parts?', acceptedAnswer: 'Yes. We maintain 99% spare parts availability to ensure fast repair times and minimal inconvenience for our customers.' }),
  defineQuestion({ name: 'How long does a repair usually take?', acceptedAnswer: 'Repair times vary depending on the complexity of the issue and parts availability. Contact our service centre for an estimated timeline for your specific repair.' }),
  defineQuestion({ name: 'Do you install appliances after delivery?', acceptedAnswer: 'Yes, we offer professional installation services for appliances. Installation options and fees will be communicated during the purchase process.' }),
  defineQuestion({ name: 'What payment method do you accept?', acceptedAnswer: 'We accept multiple payment methods both online and in-store including Juice, Internet Banking (SBM and MCB), as well as credit facilities through Rogers Capital.' }),
  defineQuestion({ name: 'What is your return policy?', acceptedAnswer: 'We have a comprehensive returns policy in place. Contact our Customer Relationship Team for specific details regarding returns and exchanges.' }),
  defineQuestion({ name: 'Do your products come with a warranty?', acceptedAnswer: 'Absolutely. All products are covered by an official manufacturer warranty, honoured locally through our certified service centre. Warranty periods vary by product category.' }),
  defineQuestion({ name: 'What are your operating hours?', acceptedAnswer: 'Operating hours vary by location. Please visit our Contact page for specific hours for each shop, service centre and warehouse.' }),
]);
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Page Header -->
    <div class="bg-white shadow-sm">
      <div class="container py-8">
        <div class="text-center">
          <h1 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h1>
          <p class="text-lg text-gray-600 max-w-2xl mx-auto">
            Find quick answers to common question about our product, service, and policy.
          </p>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <main class="container py-12">
      <div class="grid lg:grid-cols-3 gap-8">
        <!-- FAQ Categories -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-sm p-6 sticky top-8">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">
              Browse by Category
            </h2>
            <nav class="space-y-2">
              <a
                href="#all-faqs"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                All FAQs
              </a>
              <a
                href="#why-choose-us"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Why Choose Us?
              </a>
              <a
                href="#after-sales"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                After Sales Support
              </a>
              <a
                href="#delivery"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Delivery & Shipping
              </a>
              <a
                href="#orders"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Order & Payment
              </a>
              <a
                href="#returns"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Return & Exchange
              </a>
              <a
                href="#warranty"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Warranty
              </a>
              <a
                href="#support"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Customer Support
              </a>
              <a
                href="#urgent-repairs"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Urgent Repair
              </a>
              <a
                href="#business"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Business & Corporate
              </a>
              <a
                href="#hours"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Operating Hours
              </a>
              <a
                href="#careers"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Career & Opportunity
              </a>
            </nav>
          </div>
        </div>

        <!-- FAQ Content -->
        <div class="lg:col-span-2">
          <!-- All FAQs -->
          <section id="all-faqs" class="mb-12">
            <FAQ
              title=""
              :max-items="8"
              :show-categories="true"
            />
          </section>

          <!-- Category-specific FAQs -->
          <div class="space-y-12">
            <section id="why-choose-us">
              <FAQ
                title="Why Choose Us?"
                category="Why Choose Us?"
                :show-search="false"
              />
            </section>

            <section id="after-sales">
              <FAQ
                title="After Sales Support"
                category="After Sales Support"
                :show-search="false"
              />
            </section>

            <section id="delivery">
              <FAQ
                title="Delivery & Shipping"
                category="Delivery & Shipping"
                :show-search="false"
              />
            </section>

            <section id="orders">
              <FAQ
                title="Order & Payment"
                category="Order & Payment"
                :show-search="false"
              />
            </section>

            <section id="returns">
              <FAQ
                title="Return & Exchange"
                category="Return & Exchange"
                :show-search="false"
              />
            </section>

            <section id="warranty">
              <FAQ
                title="Warranty"
                category="Warranty"
                :show-search="false"
              />
            </section>

            <section id="support">
              <FAQ
                title="Customer Support"
                category="Customer Support"
                :show-search="false"
              />
            </section>

            <section id="urgent-repairs">
              <FAQ
                title="Urgent Repair"
                category="Urgent Repair"
                :show-search="false"
              />
            </section>

            <section id="business">
              <FAQ
                title="Business & Corporate"
                category="Business & Corporate"
                :show-search="false"
              />
            </section>

            <section id="hours">
              <FAQ
                title="Operating Hours"
                category="Operating Hours"
                :show-search="false"
              />
            </section>

            <section id="careers">
              <FAQ
                title="Career & Opportunity"
                category="Career & Opportunity"
                :show-search="false"
              />
            </section>
          </div>
        </div>
      </div>
    </main>

    <!-- Contact CTA -->
    <div class="bg-white border-t">
      <div class="container py-12">
        <div class="max-w-3xl mx-auto text-center">
          <p class="text-gray-600 mb-2">
            Can't find what you're looking for?
          </p>
          <!-- <h2 class="text-2xl font-bold text-gray-900 mb-4">
            Contact our Customer Relationship Team
          </h2> -->
          <p class="text-gray-600 mb-6">
            We're here to help you with any question or concern.
          </p>
          <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <NuxtLink
              to="/contact"
              class="inline-flex items-center justify-center px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors"
            >
              Contact Us
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>




