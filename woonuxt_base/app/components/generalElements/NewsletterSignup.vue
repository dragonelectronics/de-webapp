<script setup lang="ts">
const route = useRoute()

const email = ref('')
const consent = ref(true)
const honeypot = ref('')
const pending = ref(false)
const success = ref('')
const errorMessage = ref('')

let clearSuccessTimer: ReturnType<typeof setTimeout> | null = null

const clearSuccess = () => {
  if (clearSuccessTimer) {
    clearTimeout(clearSuccessTimer)
    clearSuccessTimer = null
  }
  success.value = ''
}

const submit = async () => {
  pending.value = true
  errorMessage.value = ''
  try {
    const response = await $fetch<{ message: string }>('/api/newsletter', {
      method: 'POST',
      body: {
        email: email.value,
        consent: consent.value,
        source: 'website-footer',
        website: honeypot.value,
      },
    })
    success.value = response.message || 'Thanks for subscribing.'
    email.value = ''
    clearSuccessTimer = setTimeout(clearSuccess, 5000)
  } catch (error: any) {
    errorMessage.value = error?.data?.statusMessage || 'Could not complete signup. Please try again.'
  } finally {
    pending.value = false
  }
}

watch(() => route.path, () => {
  clearSuccess()
  errorMessage.value = ''
})

onBeforeUnmount(clearSuccess)
</script>

<template>
  <section class="border-t border-gray-200 bg-gray-50" aria-labelledby="newsletter-heading">
    <div class="container py-10 md:py-14">
      <div class="mx-auto max-w-3xl text-center md:text-left">
        <p class="text-sm font-medium uppercase tracking-wide text-accent">Stay in the loop</p>
        <h2 id="newsletter-heading" class="mt-2 text-2xl font-semibold tracking-tight text-gray-900 md:text-3xl">
          Get updates &amp; special offers
        </h2>
        <p class="mt-3 text-sm leading-6 text-gray-600 md:text-base md:leading-7">
          Be first to hear about new products, promotions and seasonal offers from Dragon Electronics.
        </p>

        <div
          v-if="success"
          class="mt-8 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          role="status"
        >
          {{ success }}
        </div>

        <form v-else class="mt-8" @submit.prevent="submit">
          <!-- Honeypot for bots -->
          <label class="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
            Website
            <input v-model="honeypot" type="text" tabindex="-1" autocomplete="off">
          </label>

          <div class="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <label class="sr-only" for="newsletter-email">Email address</label>
            <input
              id="newsletter-email"
              v-model="email"
              class="min-h-12 w-full flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
              type="email"
              name="email"
              placeholder="your@email.com"
              autocomplete="email"
              required
              :disabled="pending"
            >
            <button
              class="min-h-12 w-full shrink-0 rounded-lg bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-8"
              type="submit"
              :disabled="pending"
            >
              {{ pending ? 'Subscribing…' : 'Subscribe' }}
            </button>
          </div>

          <label class="mt-4 flex items-start gap-3 text-left text-xs leading-5 text-gray-600">
            <input
              v-model="consent"
              class="mt-0.5 shrink-0"
              type="checkbox"
              required
              :disabled="pending"
            >
            <span>
              I agree to receive marketing emails from Dragon Electronics.
              You can unsubscribe anytime. See our
              <NuxtLink to="/terms-and-conditions" class="underline underline-offset-2 hover:text-accent">
                Terms &amp; Conditions
              </NuxtLink>.
            </span>
          </label>

          <p v-if="errorMessage" class="mt-4 rounded-lg bg-red-50 p-3 text-left text-sm text-red-700" role="alert">
            {{ errorMessage }}
          </p>
        </form>
      </div>
    </div>
  </section>
</template>
