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

  const result = await loginWithProvider(state, code, provider.toUpperCase());
  if (result.success) {
    window.location.href = '/?auth=1';
  } else {
    await navigateTo({ path: '/my-account', query: { error: 'oauth_failed' } });
  }
});
</script>

<template>
  <div class="flex items-center justify-center min-h-[600px]">
    <LoadingIcon size="48" />
  </div>
</template>
