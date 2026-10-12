<script setup lang="ts">
import { useSchemaOrg, defineOrganization } from '#imports';
import { CANONICAL_SITE_URL } from '~/config/canonical-site-url';

const route = useRoute();
const router = useRouter();
const nuxtApp = useNuxtApp();
const { isShowingCart, toggleCart } = useCart();
const { isShowingMobileMenu, toggleMobileMenu, addBodyClass, removeBodyClass } = useHelpers();
const { siteName } = useAppConfig();
const siteOgImage = useSiteOgImage();

const PRODUCT_OG_ROUTE_NAMES = new Set(['product-page', 'product-page-hierarchical']);

const isProductOgRoute = computed(() => PRODUCT_OG_ROUTE_NAMES.has(String(route.name ?? '')));

/**
 * Freeze the outgoing page HTML until the next page finishes loading.
 * Stops the header/footer "empty sandwich" flash on every client navigation.
 * Query-only changes (filters) are skipped — path must change.
 */
const mainRef = ref<HTMLElement | null>(null);
const frozenHtml = ref('');

function clearPageFreeze(): void {
  frozenHtml.value = '';
}

if (import.meta.client) {
  router.beforeEach((to, from) => {
    if (to.path === from.path) return;
    const live = mainRef.value?.querySelector('.page-live') as HTMLElement | null;
    if (live?.innerHTML?.trim()) {
      frozenHtml.value = live.innerHTML;
    }
  });

  const endFreeze = () => {
    nextTick(() => clearPageFreeze());
  };
  nuxtApp.hook('page:finish', endFreeze);
  nuxtApp.hook('page:loading:end', endFreeze);
  nuxtApp.hook('app:error', clearPageFreeze);
}

const closeCartAndMenu = () => {
  toggleCart(false);
  toggleMobileMenu(false);
};

watch([isShowingCart, isShowingMobileMenu], () => {
  isShowingCart.value || isShowingMobileMenu.value ? addBodyClass('overflow-hidden') : removeBodyClass('overflow-hidden');
});

watch(
  () => route.path,
  () => closeCartAndMenu(),
);

useSeoMeta({
  ogImage: () => (isProductOgRoute.value ? undefined : siteOgImage.value),
  twitterImage: () => (isProductOgRoute.value ? undefined : siteOgImage.value),
  twitterCard: 'summary_large_image',
  ogImageAlt: 'Dragon Electronics',
});

useHead({
  titleTemplate: `%s - ${siteName}`,
  script: [
    {
      src: 'https://cdnjs.cloudflare.com/ajax/libs/smoothscroll/1.5.1/SmoothScroll.min.js',
      defer: true
    }
  ]
});

useSchemaOrg([
  defineOrganization({
    name: 'Dragon Electronics',
    url: CANONICAL_SITE_URL,
    logo: `${CANONICAL_SITE_URL}/favicon/android-chrome-512x512.png`,
    sameAs: [
      'https://www.facebook.com/dragonelectronicsmauritius',
      'https://www.instagram.com/dragonelectronics_mu/',
      'https://www.youtube.com/@dragonelectronics_mu',
      'https://www.tiktok.com/@dragon.electronics.mu',
      'https://www.linkedin.com/company/dragon-electronics-mauritius/',
    ],
  }),
]);
</script>

<template>
  <NuxtLoadingIndicator class="dragon-loading-indicator" />
  <div class="flex flex-col min-h-screen">
    <AppHeader />

    <Transition name="slide-from-right">
      <LazyCart v-if="isShowingCart" />
    </Transition>

    <Transition name="slide-from-left">
      <MobileMenu v-if="isShowingMobileMenu" />
    </Transition>

    <main ref="mainRef" class="relative flex-1 w-full min-h-[60vh]">
      <!-- Snapshot of previous page stays visible until the next route resolves -->
      <div
        v-if="frozenHtml"
        class="page-nav-freeze bg-white"
        aria-hidden="true"
        v-html="frozenHtml"
      />
      <div v-show="!frozenHtml" class="page-live">
        <NuxtPage :keepalive="{ max: 8 }" />
      </div>
    </main>

    <Transition name="fade">
      <div v-if="isShowingCart || isShowingMobileMenu" class="bg-black opacity-25 inset-0 z-40 fixed" @click="closeCartAndMenu" />
    </Transition>

    <BackToTop />
    <CompareBar />
    <WhatsAppFloat />
    <LazyNewsletterSignup hydrate-on-visible />
    <LazyAppFooter hydrate-on-visible />
  </div>
</template>

<style lang="postcss">
html,
body {
  @apply bg-white text-gray-900;
  scroll-behavior: smooth;
}

/* Apply LG fonts globally */
h1, h2, h3, h4, h5, h6 {
  font-family: 'LG EI Headline', sans-serif;
}

p, span, a, button, input, textarea, select, label, li, td, th {
  font-family: 'LG EI Text', sans-serif;
}

/* Apply Inter font to navigation elements */
nav, nav *, .nav, .nav *, [role="navigation"], [role="navigation"] * {
  font-family: 'Inter', sans-serif;
}

img {
  image-rendering: crisp-edges;
  image-rendering: -webkit-optimize-contrast;
}

pre {
  @apply rounded bg-gray-800 my-8 text-xs text-white p-4 whitespace-pre-wrap overflow-auto;
}

select {
  @apply bg-white border rounded-md font-medium border-gray-300 flex-1 text-sm p-1.5 pr-12 pl-4 text-gray-500 relative inline-flex items-center hover:bg-gray-50 focus:z-20 py-2 px-4 appearance-none;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' viewBox='0 0 16 16'%3E%3Cpath stroke='%23333' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M4 6l4 4 4-4'/%3E%3C/svg%3E")
    center right 10px no-repeat;
  background-size: 1rem;
  padding-right: 2.5rem;
}

/* Slide-from-right & Slide-from-left */
.slide-from-right-leave-active,
.slide-from-right-enter-active,
.slide-from-left-leave-active,
.slide-from-left-enter-active {
  transition: transform 300ms ease-in-out;
}

.slide-from-right-enter-from,
.slide-from-right-leave-to {
  transform: translateX(500px);
}

.slide-from-left-enter-from,
.slide-from-left-leave-to {
  transform: translateX(-500px);
}

/* Fade */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 300ms ease-in-out;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Scale Y */
.scale-y-enter-active,
.scale-y-leave-active {
  transition: all 500ms linear;
  will-change: max-height, opacity;
  max-height: 9999px;
  overflow: hidden;
  opacity: 1;
}

.scale-y-enter-from,
.scale-y-leave-to {
  max-height: 0;
  opacity: 0;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

:root {
  --color-accent: #c40653;
  --color-accent-dark: #9b2a46;
  --color-accent-light: #d4266a;
}

/* Update Tailwind accent colors to use CSS custom properties */
:root {
  --tw-color-accent: var(--color-accent);
  --tw-color-accent-dark: var(--color-accent-dark);
  --tw-color-accent-light: var(--color-accent-light);
}

/* Global scrollbar styling - apply to all scrollbars except main page */
*:not(html)::-webkit-scrollbar-track,
*:not(html)::-webkit-scrollbar {
  @apply rounded bg-gray-100 w-1.5;
}

*:not(html)::-webkit-scrollbar-thumb {
  @apply rounded;
  background-color: #c40653;
}

*:not(html)::-webkit-scrollbar-thumb:hover,
*:not(html)::-webkit-scrollbar-thumb:active {
  background-color: #9b2a46;
}

/* Main page scrollbars - wider for better usability */
body::-webkit-scrollbar-track,
body::-webkit-scrollbar {
  width: 12px !important;
  background-color: #ffffff !important;
  border-radius: 0.375rem !important;
}

body::-webkit-scrollbar-thumb {
  background-color: #c40653 !important;
  border-radius: 0.375rem !important;
}

body::-webkit-scrollbar-thumb:hover,
body::-webkit-scrollbar-thumb:active {
  background-color: #9b2a46 !important;
}

/* Keep the existing custom-scrollbar class for backward compatibility */
.custom-scrollbar::-webkit-scrollbar-track,
.custom-scrollbar::-webkit-scrollbar {
  @apply rounded bg-gray-100 w-1.5;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  @apply rounded;
  background-color: #c40653;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover,
.custom-scrollbar::-webkit-scrollbar-thumb:active {
  background-color: #9b2a46;
}

@keyframes fadeIn {
  0% {
    opacity: 0.001;
  }

  100% {
    opacity: 1;
  }
}

@keyframes fadeDisabledIn {
  0% {
    opacity: 0.001;
  }

  100% {
    opacity: 0.7;
  }
}

@keyframes fadeOut {
  0% {
    opacity: 1;
  }

  100% {
    opacity: 0.001;
  }
}

.page-enter-active,
.page-leave-active {
  transition: opacity 20ms;
}

.page-enter,
.page-leave-to {
  opacity: 0;
}

.page-enter-active {
  animation-duration: 200ms;
  animation-name: fadeIn;
  animation-timing-function: linear;
  backface-visibility: hidden;
}

.page-leave-active {
  animation-name: fadeOut;
  animation-duration: 200ms;
}

@keyframes skelaton {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

img.skeleton,
.page-nav-placeholder .skeleton {
  animation: skelaton 2000ms infinite cubic-bezier(0.4, 0, 0.2, 1);
  background-image: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  background-color: #f0f0f0;
}

input[type='checkbox'],
input[type='radio'] {
  @apply bg-white border rounded-lg cursor-pointer font-sans outline-none border-gray-300 w-full p-3 transition-all duration-150 appearance-none hover:border-primary;

  width: 1em;
  height: 1em;
  position: relative;
  cursor: pointer;
  border-radius: 4px;
  padding: 0;
}

input[type='radio'] {
  border-radius: 50%;
}

input[type='checkbox']:after,
input[type='radio']:after {
  content: '';
  display: block;
  opacity: 0;
  transition: all 250ms cubic-bezier(0.65, -0.43, 0.4, 1.71);
}

input[type='checkbox']:after {
  width: 5px;
  height: 9px;
  border: 2px solid #fff;
  border-top: 0;
  border-left: 0;
  transform: rotate(0deg) translate(-1px, 1px) scale(0.75);
  position: absolute;
  top: 3px;
  left: 6.5px;
}

input[type='radio']:after {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  transform: scale(0);
  position: absolute;
  background: #fff;
  top: 4px;
  left: 4px;
}

input[type='checkbox']:checked:after,
input[type='checkbox'] + label,
input[type='radio'] + label {
  @apply cursor-pointer text-gray-600 hover:text-primary;
}

input[type='checkbox']:checked + label,
input[type='radio']:checked + label {
  @apply text-gray-800 hover:text-primary-dark;
}

input[type='checkbox']:checked,
input[type='radio']:checked {
  @apply bg-accent border-0;
}

input[type='checkbox']:checked:after {
  opacity: 1;
  transform: rotate(45deg) translate(-1px, 1px) scale(1);
}

input[type='radio']:checked:after {
  opacity: 1;
  transform: scale(1);
}

/* Dragon Electronics Loading Indicator */
.dragon-loading-indicator {
  background: linear-gradient(90deg, var(--color-accent) 0%, var(--color-accent-light) 50%, var(--color-accent-dark) 100%) !important;
  height: 3px !important;
  box-shadow: 0 0 10px rgba(196, 6, 83, 0.3) !important;
}

.dragon-loading-indicator::after {
  content: '';
  position: absolute;
  right: 0;
  top: 0;
  width: 100px;
  height: 100%;
  background: linear-gradient(90deg, transparent 0%, var(--color-accent) 100%);
  box-shadow: 0 0 10px var(--color-accent), 0 0 5px var(--color-accent);
  opacity: 0.8;
  transform: rotate(3deg) translate(0px, -4px);
}
</style>
