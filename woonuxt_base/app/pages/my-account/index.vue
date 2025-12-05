<script lang="ts" setup>
const { logoutUser, viewer, avatar, isPending } = useAuth();
const { cart, refreshCart } = useCart();
const route = useRoute();

const activeTab = computed(() => route.query.tab || 'my-details');
const isLoading = ref(true);
const loadTimeout = ref<NodeJS.Timeout | null>(null);

// Show loader only for a reasonable time, then show login form if no viewer
const showLoader = computed(() => {
  // If we have viewer, don't show loader
  if (viewer.value) return false;
  // If we're still loading and haven't timed out, show loader
  if (isLoading.value) return true;
  // Otherwise, show login form
  return false;
});

// Explicitly try to load viewer data when page mounts
// This ensures data loads even if refreshCart failed during login
onMounted(async () => {
  // Set a timeout to stop showing loader after 10 seconds
  loadTimeout.value = setTimeout(() => {
    isLoading.value = false;
    console.warn('⏱️ Loader timeout reached - showing login form');
  }, 10000);

  // If we don't have viewer data, try to refresh cart
  if (!viewer.value) {
    console.log('🔄 Loading viewer data on my-account page...');
    try {
      const success = await refreshCart();
      if (success && viewer.value) {
        console.log('✅ Viewer data loaded successfully');
        isLoading.value = false;
        if (loadTimeout.value) clearTimeout(loadTimeout.value);
      } else {
        console.warn('⚠️ refreshCart returned false or viewer still null');
        isLoading.value = false;
        if (loadTimeout.value) clearTimeout(loadTimeout.value);
      }
    } catch (error: any) {
      console.error('❌ Failed to load viewer data on my-account page:', {
        message: error?.message,
        gqlErrors: error?.gqlErrors,
        status: error?.status,
        response: error?.response
      });
      isLoading.value = false;
      if (loadTimeout.value) clearTimeout(loadTimeout.value);
    }
  } else {
    console.log('✅ Viewer data already available');
    isLoading.value = false;
    if (loadTimeout.value) clearTimeout(loadTimeout.value);
  }
});

onUnmounted(() => {
  if (loadTimeout.value) {
    clearTimeout(loadTimeout.value);
  }
});

useSeoMeta({
  title: `My Account`,
});
</script>

<template>
  <div class="container min-h-[600px]">
    <div v-if="showLoader" class="flex flex-col min-h-[500px]">
      <LoadingIcon class="m-auto" />
    </div>
    <template v-else>
      <LazyLoginAndRegister v-if="!viewer" />
      <div v-else class="flex flex-col items-start justify-between w-full lg:gap-12 mb-24 lg:flex-row">
        <div class="mt-2 lg:sticky top-16 w-full lg:max-w-[260px]">
          <section class="my-8 flex gap-4 items-start justify-center w-full">
            <img v-if="avatar" :src="avatar" class="rounded-full aspect-square border border-white" alt="user-image" width="48" height="48" />
            <div class="flex-1 text-balance leading-tight w-full text-ellipsis overflow-hidden">
              <div class="text-lg font-semibold">Welcome, {{ viewer?.firstName }}</div>
              <span v-if="viewer?.email" class="text-gray-400 font-light" :title="viewer?.email">{{ viewer?.email }}</span>
            </div>
            <button class="flex text-gray-700 items-center flex-col p-2 px-4 rounded-lg hover:bg-white hover:text-red-700 lg:hidden" @click="logoutUser">
              <LoadingIcon v-if="isPending" size="22" color="#B91C1B" />
              <Icon v-else name="ion:log-out-outline" size="22" />
              <small>{{ $t('messages.account.logout') }}</small>
            </button>
          </section>
          <hr class="my-8" />
          <nav class="flex text-gray-700 lg:grid flex-wrap w-full gap-1.5 my-8 min-w-[240px] lg:w-auto items-start">
            <NuxtLink to="/my-account?tab=my-details" class="flex items-center gap-4 p-2 px-4" :class="{ active: activeTab == 'my-details' }">
              <Icon name="ion:information-circle-outline" size="22" />
              {{ $t('messages.general.myDetails') }}
            </NuxtLink>
            <NuxtLink to="/my-account?tab=orders" class="flex items-center gap-4 p-2 px-4" :class="{ active: activeTab == 'orders' }">
              <Icon name="ion:bag-check-outline" size="22" />
              {{ $t('messages.shop.order', 2) }}
            </NuxtLink>
            <NuxtLink to="/my-account?tab=downloads" class="flex items-center gap-4 p-2 px-4" :class="{ active: activeTab == 'downloads' }">
              <Icon name="ion:cloud-download-outline" size="22" />
              {{ $t('messages.general.downloads') }}
            </NuxtLink>
            <NuxtLink to="/my-account?tab=wishlist" class="flex items-center gap-4 p-2 px-4" :class="{ active: activeTab == 'wishlist' }">
              <Icon name="ion:heart-outline" size="22" />
              Wishlist
            </NuxtLink>
          </nav>
          <template class="hidden lg:block">
            <hr class="my-8" />
            <button class="flex text-gray-700 items-center gap-4 p-2 px-4 w-full rounded-lg hover:bg-white hover:text-red-700" @click="logoutUser">
              <LoadingIcon v-if="isPending" size="22" />
              <Icon v-else name="ion:log-out-outline" size="22" />
              {{ $t('messages.account.logout') }}
            </button>
          </template>
        </div>

        <main class="flex-1 w-full lg:my-8 rounded-lg max-w-screen-lg lg:sticky top-24">
          <AccountMyDetails v-if="activeTab === 'my-details'" :user="viewer" />
          <OrderList v-else-if="activeTab === 'orders'" />
          <DownloadList v-else-if="activeTab === 'downloads'" />
          <WishList v-else-if="activeTab === 'wishlist'" />
        </main>
      </div>
    </template>
  </div>
</template>

<style lang="postcss" scoped>
nav a {
  @apply rounded-md;

  &.active,
  &:focus,
  &:hover {
    @apply bg-white shadow;
  }

  & svg {
    @media (max-width: 640px) {
      display: none !important;
    }
  }
}
</style>
