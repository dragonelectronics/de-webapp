<script setup lang="ts">
useSeoMeta({ robots: 'noindex, nofollow' });

const route = useRoute();
const { loginWithProvider } = useAuth();

onMounted(async () => {
  const provider = route.params.provider as string;
  const code = route.query.code as string;
  const state = route.query.state as string;
  const error = route.query.error as string;

  if (error || !code || !state || !provider) {
    await navigateTo('/my-account');
    return;
  }

  console.log('[OAuth Debug] provider:', provider, 'code:', code?.substring(0, 10) + '...', 'state:', state?.substring(0, 10) + '...');
  const result = await loginWithProvider(state, code, provider.toUpperCase());
  console.log('[OAuth Debug] result:', JSON.stringify(result));
  if (result.success) {
    await navigateTo('/');
  } else {
    console.error('[OAuth Debug] Login failed:', result.error);
    await navigateTo({ path: '/my-account', query: { error: 'oauth_failed' } });
  }
});
</script>

<template>
  <div class="flex items-center justify-center min-h-[600px]">
    <LoadingIcon size="48" />
  </div>
</template>
