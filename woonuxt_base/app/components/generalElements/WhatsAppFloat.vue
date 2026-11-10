<template>
  <div class="fixed bottom-24 right-4 md:bottom-6 md:right-6 z-50 flex flex-col items-end gap-2 pointer-events-none">
    <!-- Help bubble -->
    <Transition name="wa-bubble">
      <div
        v-if="showBubble"
        class="pointer-events-auto relative max-w-[220px] sm:max-w-[260px] bg-white text-gray-800 text-sm leading-snug rounded-2xl rounded-br-sm shadow-lg px-4 py-3"
        role="dialog"
        aria-label="WhatsApp help prompt"
      >
        <button
          type="button"
          class="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center rounded-full bg-gray-200 text-gray-600 hover:bg-gray-300 text-xs leading-none"
          aria-label="Dismiss help message"
          @click.stop="dismissBubble"
        >
          ✕
        </button>
        <a
          href="https://wa.me/23052881888"
          target="_blank"
          rel="noopener noreferrer"
          class="block pr-1"
          @click="dismissBubble"
        >
          Need help? Message us on WhatsApp - we're happy to assist.
        </a>
      </div>
    </Transition>

    <!-- WhatsApp button -->
    <a
      href="https://wa.me/23052881888"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      class="pointer-events-auto relative flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] text-white shadow-lg hover:bg-[#1ebe5d] hover:scale-110 transition-all duration-200"
    >
      <span class="absolute inset-0 rounded-full bg-[#25D366] opacity-30 wa-ping" />
      <svg class="relative w-7 h-7" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    </a>
  </div>
</template>

<script setup lang="ts">
const STORAGE_KEY = 'wa_help_bubble_dismissed'
const SHOW_DELAY_MS = 5 * 60 * 1000 // 5 minutes before first show
const AUTO_HIDE_MS = 8 * 1000 // auto-dismiss if no interaction

const showBubble = ref(false)
let showTimer: ReturnType<typeof setTimeout> | null = null
let hideTimer: ReturnType<typeof setTimeout> | null = null

const clearHideTimer = () => {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

const dismissBubble = () => {
  clearHideTimer()
  showBubble.value = false
  try {
    sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // ignore storage errors
  }
}

const openBubble = () => {
  showBubble.value = true
  clearHideTimer()
  hideTimer = setTimeout(() => {
    dismissBubble()
  }, AUTO_HIDE_MS)
}

onMounted(() => {
  try {
    if (sessionStorage.getItem(STORAGE_KEY)) return
  } catch {
    // ignore
  }

  showTimer = setTimeout(() => {
    openBubble()
  }, SHOW_DELAY_MS)
})

onBeforeUnmount(() => {
  if (showTimer) clearTimeout(showTimer)
  clearHideTimer()
})
</script>

<style scoped>
.wa-ping {
  animation: wa-ping 2.5s cubic-bezier(0, 0, 0.2, 1) infinite;
}

@keyframes wa-ping {
  75%, 100% {
    transform: scale(2);
    opacity: 0;
  }
}

.wa-bubble-enter-active,
.wa-bubble-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.wa-bubble-enter-from,
.wa-bubble-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.95);
}
</style>
