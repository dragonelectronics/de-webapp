<script setup lang="ts">
const route = useRoute();
const { error } = defineProps<{ error: any }>();
const { t } = useI18n();
const { isShowingCart, toggleCart } = useCart();
const { isShowingMobileMenu, toggleMobileMenu, addBodyClass, removeBodyClass } = useHelpers();

type ErrorVariant = 'page-not-found' | 'product-not-found' | 'discontinued-product' | 'generic-error';

const errorVariant = computed<ErrorVariant>(() => {
  if (error?.data?.variant) return error.data.variant;
  if (error?.statusCode === 404) return 'page-not-found';
  return 'generic-error';
});

const showBrowseCategories = computed(() => errorVariant.value !== 'generic-error');

const errorContent = computed(() => {
  switch (errorVariant.value) {
    case 'discontinued-product':
      return {
        icon: 'ion:cube-outline',
        title: t('messages.errors.productDiscontinued.title'),
        description: t('messages.errors.productDiscontinued.description'),
      };
    case 'product-not-found':
      return {
        icon: 'ion:search-outline',
        title: t('messages.errors.productNotFound.title'),
        description: t('messages.errors.productNotFound.description'),
      };
    case 'page-not-found':
      return {
        icon: 'ion:compass-outline',
        title: t('messages.errors.pageNotFound.title'),
        description: t('messages.errors.pageNotFound.description'),
      };
    default:
      return {
        icon: 'ion:alert-circle-outline',
        title: t('messages.error.general'),
        description: error?.message || '',
      };
  }
});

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
  title: errorContent.value.title,
  description: errorContent.value.description,
  robots: 'noindex, nofollow',
});
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <AppHeader />

    <Transition name="slide-from-right">
      <LazyCart v-if="isShowingCart" />
    </Transition>

    <Transition name="slide-from-left">
      <LazyMobileMenu v-if="isShowingMobileMenu" />
    </Transition>

    <main class="flex-1 w-[90%] max-w-2xl mx-auto py-12 md:py-16 text-center">
      <Icon :name="errorContent.icon" size="48" class="text-gray-300 mx-auto mb-4" />
      <h1 class="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{{ errorContent.title }}</h1>
      <p class="text-gray-600 mb-8 max-w-md mx-auto">{{ errorContent.description }}</p>

      <CategoryBrowseGrid v-if="showBrowseCategories" :label="t('messages.errors.browseCategories')" class="mb-8" />

      <NuxtLink
        to="/"
        class="inline-block text-sm font-medium text-primary hover:underline"
      >
        {{ t('messages.errors.backToHome') }}
      </NuxtLink>
    </main>

    <Transition name="fade">
      <div v-if="isShowingCart || isShowingMobileMenu" class="bg-black opacity-25 inset-0 z-40 fixed" @click="closeCartAndMenu" />
    </Transition>

    <LazyAppFooter hydrate-on-visible />
  </div>
</template>
