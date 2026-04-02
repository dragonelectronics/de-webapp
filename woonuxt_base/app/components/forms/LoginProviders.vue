<script setup lang="ts">
import { LoginProviderEnum } from '#woo';
const { loginClients, loginWithProvider } = useAuth();

const props = defineProps<{ disabled?: boolean }>();

const route = useRoute();
const router = useRouter();
const { storeSettings } = useAppConfig();

// Handle OAuth callback - detect provider if missing
const isProcessing = ref(false);
const processOAuthCallback = () => {
  const { provider, code, state } = route.query as { provider?: string; code?: string; state?: string };
  
  if (!code || !state || isProcessing.value) return;
  
  let detectedProvider = provider;
  
  // If provider is missing, try to detect from available login clients
  if (!detectedProvider && loginClients.value?.length) {
    const googleClient = loginClients.value.find((client: LoginClient) => 
      client.provider === LoginProviderEnum.GOOGLE
    );
    if (googleClient) {
      detectedProvider = 'GOOGLE';
    }
  }
  
  if (detectedProvider) {
    isProcessing.value = true;
    console.log('Processing OAuth login with provider:', detectedProvider);
    loginWithProvider(state, code, detectedProvider.toUpperCase())
      .then((result) => {
        isProcessing.value = false;
        if (result.success) {
          console.log('OAuth login successful, redirecting...');
          router.replace('/my-account');
        } else {
          console.error('OAuth login failed:', result.error);
          router.replace({ path: '/my-account', query: { error: 'oauth_failed' } });
        }
      })
      .catch((error) => {
        isProcessing.value = false;
        console.error('OAuth login error:', error);
        router.replace({ path: '/my-account', query: { error: 'oauth_failed' } });
      });
  } else if (code && state) {
    console.warn('OAuth callback received but provider not detected. loginClients:', loginClients.value);
  }
};

// Watch for route query changes and loginClients loading
watch([() => route.query, loginClients], ([query, clients]) => {
  const { provider: queryProvider, code: queryCode, state: queryState } = query as { provider?: string; code?: string; state?: string };
  
  if (queryCode && queryState && (queryProvider || (clients as LoginClient[])?.length)) {
    processOAuthCallback();
  }
}, { immediate: true });

const providerIcons = {
  FACEBOOK: 'ion:logo-facebook',
  GITHUB: 'ion:logo-github',
  GOOGLE: 'ion:logo-google',
  INSTAGRAM: 'ion:logo-instagram',
  LINKEDIN: 'ion:logo-linkedin',
};

const socialLoginsDisplay = storeSettings?.socialLoginsDisplay || 'buttons';
const socialLoginProviders = computed(
  () => loginClients.value?.filter((loginClient: LoginClient) => loginClient?.provider !== LoginProviderEnum.PASSWORD) || [],
);

const labelFallback = (provider?: LoginProviderEnum | null) => {
  if (!provider) return 'Login';
  return `Login with ${provider.charAt(0).toUpperCase() + provider.slice(1).toLowerCase()}`;
};

const showHint = ref(false);
let hintTimer: ReturnType<typeof setTimeout> | null = null;

const handleDisabledClick = () => {
  if (hintTimer) clearTimeout(hintTimer);
  showHint.value = true;
  hintTimer = setTimeout(() => { showHint.value = false; }, 3000);
};
</script>

<style scoped>
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.25s ease;
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>

<template>
  <div v-if="socialLoginProviders?.length">
    <div
      class="gap-4"
      :class="
        socialLoginsDisplay === 'buttons' ? 'grid gap-4 grid-cols-[repeat(auto-fit,minmax(180px,1fr))] justify-center' : ' flex gap-4 flex-wrap justify-center'
      ">
      <div v-for="(loginClient, index) in socialLoginProviders" :key="index" class="relative group">
        <NuxtLink
          v-if="loginClient && loginClient?.authorizationUrl"
          :to="loginClient?.authorizationUrl"
          class="flex items-center justify-center gap-3 p-3 bg-white rounded-lg shadow-sm hover:shadow transition duration-100 ease-in-out"
          :class="{ 'opacity-50': props.disabled }">
          <Icon v-if="loginClient.provider" :name="providerIcons[loginClient.provider as keyof typeof providerIcons]" size="20" />
          <icon v-else name="ion:log-in" size="20" />
          <span v-if="socialLoginsDisplay === 'buttons'">{{ loginClient.name || labelFallback(loginClient.provider) }}</span>
        </NuxtLink>

        <!-- Intercept overlay when disabled -->
        <div
          v-if="props.disabled"
          class="absolute inset-0 cursor-not-allowed rounded-lg"
          @click="handleDisabledClick">
          <!-- Desktop tooltip -->
          <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[180px] hidden group-hover:flex items-center gap-1.5 bg-gray-800 text-white text-xs rounded-md px-3 py-2 shadow-lg pointer-events-none z-10">
            <Icon name="ion:information-circle-outline" size="14" class="shrink-0" />
            <span>Accept T&amp;C to continue</span>
            <div class="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile tap hint -->
    <Transition name="slide-fade">
      <div v-if="showHint" class="flex items-center gap-2 mt-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
        <Icon name="ion:information-circle-outline" size="16" class="shrink-0" />
        <span>Please accept our Terms &amp; Conditions first.</span>
      </div>
    </Transition>

    <!-- or continue with email -->
    <div class="flex items-center justify-center gap-4 my-8 leading-none">
      <div class="border-b w-1/3 flex-1"></div>
      <div class="text-gray-400">{{ $t('messages.account.orContinueWithEmail') }}</div>
      <div class="border-b w-1/3 flex-1"></div>
    </div>
  </div>
</template>
