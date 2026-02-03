<script setup lang="ts">
// Meta tags for SEO
useHead({
  title: 'Frequently Asked Questions | Dragon Electronics',
  meta: [
    {
      name: 'description',
      content: 'Find answers to common questions about our products, delivery, returns, and services at Dragon Electronics.'
    }
  ]
});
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
            Find quick answers to common questions about our products, services, and policies.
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
                Orders & Payments
              </a>
              <a
                href="#returns"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Returns & Exchanges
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
                Urgent Repairs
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
                Careers & Opportunities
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
                title="Orders & Payments"
                category="Orders & Payments"
                :show-search="false"
              />
            </section>

            <section id="returns">
              <FAQ
                title="Returns & Exchanges"
                category="Returns & Exchanges"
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
                title="Urgent Repairs"
                category="Urgent Repairs"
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
                title="Careers & Opportunities"
                category="Careers & Opportunities"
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
          <h2 class="text-2xl font-bold text-gray-900 mb-4">
            Still have questions?
          </h2>
          <p class="text-gray-600 mb-6">
            Our customer support team is here to help you with any questions or concerns.
          </p>
          <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <NuxtLink
              to="/contact"
              class="inline-flex items-center justify-center px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors"
            >
              Contact Us
            </NuxtLink>
            <NuxtLink
              to="/store-locator"
              class="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              Find a Store
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>




