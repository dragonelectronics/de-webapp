<script setup lang="ts">
const route = useRoute()
const { baseUrl } = useAppConfig()

const token = computed(() => String(route.query.token || '').trim())
const pending = ref(false)
const done = ref(false)
const message = ref('')
const errorMessage = ref('')

useSeoMeta({
  title: 'Unsubscribe',
  robots: 'noindex, nofollow',
})
useHead({
  link: [{ rel: 'canonical', href: `${baseUrl}/newsletter/unsubscribe` }],
})

const unsubscribe = async () => {
  if (!token.value || pending.value) return

  pending.value = true
  errorMessage.value = ''
  try {
    const response = await $fetch<{ message: string }>('/api/newsletter/unsubscribe', {
      method: 'POST',
      body: { token: token.value },
    })
    done.value = true
    message.value = response.message || 'You have been unsubscribed.'
  } catch (error: any) {
    errorMessage.value = error?.data?.statusMessage || 'Could not unsubscribe. Please try again.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="min-h-[50vh] bg-gray-50">
    <div class="container py-12 md:py-16">
      <div class="mx-auto max-w-lg rounded-lg border border-gray-200 bg-white p-6 md:p-8 text-center">
        <h1 class="text-2xl font-semibold text-gray-900">Unsubscribe</h1>

        <template v-if="!token">
          <p class="mt-4 text-sm text-gray-600">
            This unsubscribe link is missing or invalid. You can also email
            <a
              class="text-accent underline underline-offset-2"
              href="mailto:dragonelectronicsmarketing@gmail.com?subject=Stop%20Newsletter"
            >Stop Newsletter</a>
            to dragonelectronicsmarketing@gmail.com
          </p>
        </template>

        <template v-else-if="done">
          <p class="mt-4 text-sm text-emerald-800" role="status">{{ message }}</p>
          <NuxtLink to="/" class="mt-6 inline-block text-sm font-medium text-accent hover:underline">
            Back to home
          </NuxtLink>
        </template>

        <template v-else>
          <p class="mt-4 text-sm text-gray-600">
            Confirm you want to stop receiving the Dragon Electronics newsletter
          </p>
          <button
            type="button"
            class="mt-6 min-h-12 w-full rounded-lg bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-dark disabled:opacity-60 sm:w-auto"
            :disabled="pending"
            @click="unsubscribe"
          >
            {{ pending ? 'Unsubscribing…' : 'Confirm unsubscribe' }}
          </button>
          <p v-if="errorMessage" class="mt-4 text-sm text-red-700" role="alert">{{ errorMessage }}</p>
        </template>
      </div>
    </div>
  </div>
</template>
