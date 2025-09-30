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
                href="#delivery"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Delivery & Shipping
              </a>
              <a
                href="#orders"
                class="block px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
              >
                Orders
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
            <section id="delivery">
              <FAQ
                title="Delivery & Shipping"
                :max-items="3"
              />
            </section>

            <section id="orders">
              <FAQ
                title="Orders & Tracking"
                :max-items="2"
              />
            </section>

            <section id="returns">
              <FAQ
                title="Returns & Exchanges"
                :max-items="2"
              />
            </section>

            <section id="warranty">
              <FAQ
                title="Warranty Information"
                :max-items="2"
              />
            </section>

            <section id="support">
              <FAQ
                title="Customer Support"
                :max-items="2"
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
              Contact Support
            </NuxtLink>
            <a
              href="tel:1-800-DRAGON-1"
              class="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              Call 1-800-DRAGON-1
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>




