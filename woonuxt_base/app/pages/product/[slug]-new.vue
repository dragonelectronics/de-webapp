<script lang="ts" setup>
import { StockStatusEnum, ProductTypesEnum, type AddToCartInput } from '#woo';

const route = useRoute();
const runtimeConfig = useRuntimeConfig();
const { storeSettings } = useAppConfig();
const { arraysEqual, formatArray, checkForVariationTypeOfAny } = useHelpers();
const { addToCart, isUpdatingCart } = useCart();
const { t } = useI18n();
const slug = route.params.productSlug as string;

const productCategoryPermallink = runtimeConfig?.public?.PRODUCT_CATEGORY_PERMALINK || '/product-category/';

const { data } = await useAsyncGql('getProduct', { slug });
if (!data.value?.product) {
  throw showError({ statusCode: 404, statusMessage: t('messages.shop.productNotFound') });
}

const product = ref<Product>(data?.value?.product);
const quantity = ref<number>(1);
const activeVariation = ref<Variation | null>(null);
const variation = ref<VariationAttribute[]>([]);
const indexOfTypeAny = computed<number[]>(() => checkForVariationTypeOfAny(product.value));
const attrValues = ref();
const isSimpleProduct = computed<boolean>(() => product.value?.type === ProductTypesEnum.SIMPLE);
const isVariableProduct = computed<boolean>(() => product.value?.type === ProductTypesEnum.VARIABLE);
const isExternalProduct = computed<boolean>(() => product.value?.type === ProductTypesEnum.EXTERNAL);

const type = computed(() => activeVariation.value || product.value);
const selectProductInput = computed<any>(() => ({ productId: type.value?.databaseId, quantity: quantity.value })) as ComputedRef<AddToCartInput>;

const mergeLiveStockStatus = (payload: Product): void => {
  product.value.stockStatus = payload.stockStatus ?? product.value?.stockStatus;

  payload.variations?.nodes?.forEach((variation: Variation, index: number) => {
    if (product.value?.variations?.nodes[index]) {
      product.value.variations.nodes[index].stockStatus = variation.stockStatus;
    }
  });
};

onMounted(async () => {
  try {
    const { product } = await GqlGetStockStatus({ slug });
    if (product) mergeLiveStockStatus(product as Product);
  } catch (error: any) {
    const errorMessage = error?.gqlErrors?.[0].message;
    if (errorMessage) console.error(errorMessage);
  }
});

const updateSelectedVariations = (variations: VariationAttribute[]): void => {
  if (!product.value.variations) return;

  attrValues.value = variations.map((el) => ({ attributeName: el.name, attributeValue: el.value }));
  const clonedVariations = JSON.parse(JSON.stringify(variations));
  const getActiveVariation = product.value.variations?.nodes.filter((variation: any) => {
    // If there is any variation of type ANY set the value to ''
    if (variation.attributes) {
      // Set the value of the variation of type ANY to ''
      indexOfTypeAny.value.forEach((index) => (clonedVariations[index].value = ''));

      return arraysEqual(formatArray(variation.attributes.nodes), formatArray(clonedVariations));
    }
  });

  // Set variation to the selected variation if it exists
  activeVariation.value = getActiveVariation?.[0] || null;

  selectProductInput.value.variationId = activeVariation.value?.databaseId ?? null;
  selectProductInput.value.variation = activeVariation.value ? attrValues.value : null;
  variation.value = variations;
};

const stockStatus = computed(() => {
  if (isVariableProduct.value) {
    return activeVariation.value?.stockStatus || StockStatusEnum.OUT_OF_STOCK;
  }
  return type.value?.stockStatus || StockStatusEnum.OUT_OF_STOCK;
});

const disabledAddToCart = computed(() => {
  const isOutOfStock = stockStatus.value === StockStatusEnum.OUT_OF_STOCK;
  const isInvalidType = !type.value;
  const isCartUpdating = isUpdatingCart.value;
  const isValidActiveVariation = isVariableProduct.value ? !!activeVariation.value : true;
  return isInvalidType || isOutOfStock || isCartUpdating || !isValidActiveVariation;
});
</script>

<template>
  <div class="flex flex-col min-h-screen">
    <!-- Breadcrumb moved outside main container with custom styling -->
    <Breadcrumb 
      v-if="storeSettings.showBreadcrumbOnSingleProduct" 
      :product 
      class="flex text-sm leading-none text-gray-400 gap-1 items-center mb-6 px-4 md:px-0"
      style="padding: 20px 20px 0px 0px; margin-left: 5%; width: 90%;" />

    <!-- New Sticky Title Bar - Mobile Responsive -->
    <div 
      class="flex flex-col md:flex-row justify-between mb-4 mx-4 md:mx-auto"
      style="
        background-color: #f5f5f5;
        padding: 20px;
        border-radius: 20px;
        z-index: 99;
        position: sticky;
        top: 0;
        width: 90%;
        align-self: center;
      ">
      <!-- Product Title - Full width on mobile, flex-1 on desktop -->
      <div class="flex-1 mb-4 md:mb-0">
        <h1 class="flex flex-wrap items-center gap-2 mb-2 text-lg md:text-2xl font-sesmibold">
          {{ type.name }}
          <LazyWPAdminLink :link="`/wp-admin/post.php?post=${product.databaseId}&action=edit`">Edit</LazyWPAdminLink>
        </h1>
      </div>
      
      <!-- Pricing and Add to Cart - Stacked on mobile, side by side on desktop -->
      <div class="flex flex-col md:flex-row items-center gap-4">
        <div 
          class="flex font-semibold text-lg md:text-xl justify-center"
          style="margin-right: 0; align-self: center;">
          <span class="text-gray-400 line-through font-normal">{{ type.regularPrice }}</span>
          <span class="ml-2">{{ type.salePrice || type.regularPrice }}</span>
        </div>
        <AddToCartButton 
          v-if="isVariableProduct || isSimpleProduct"
          class="rounded-lg flex font-bold text-white text-center min-w-[150px] p-2.5 gap-4 items-center justify-center focus:outline-none w-full md:w-auto" 
          :disabled="disabledAddToCart" 
          :class="{ loading: isUpdatingCart }" />
      </div>
    </div>

    <main class="container relative py-6 xl:max-w-7xl px-4 md:px-0">
      <div v-if="product">
        <SEOHead :info="product" />

        <!-- Mobile-first layout: Stack vertically on mobile, side-by-side on desktop -->
        <div class="flex flex-col gap-6 md:gap-10 md:flex-row md:justify-between lg:gap-24">
          <!-- Product Image Gallery - Full width on mobile -->
          <div class="w-full md:flex-1">
            <ProductImageGallery
              v-if="product.image"
              class="relative w-full"
              :main-image="product.image"
              :gallery="product.galleryImages!"
              :node="type"
              :activeVariation="activeVariation || {}" />
            <NuxtImg v-else class="relative w-full skeleton" src="/images/placeholder.jpg" :alt="product?.name || 'Product'" />
          </div>

          <!-- Product Details - Full width on mobile, constrained on desktop -->
          <div class="w-full md:lg:max-w-md xl:max-w-lg md:py-2">
            <!-- Stock Status and SKU - Mobile optimized -->
            <div class="grid gap-2 my-4 md:my-8 text-sm empty:hidden">
              <div v-if="!isExternalProduct" class="flex items-center gap-2">
                <span class="text-gray-400">{{ $t('messages.shop.availability') }}: </span>
                <StockStatus :stockStatus @updated="mergeLiveStockStatus" />
              </div>
              <div class="flex items-center gap-2" v-if="storeSettings.showSKU && product.sku">
                <span class="text-gray-400">{{ $t('messages.shop.sku') }}: </span>
                <span>{{ product.sku || 'N/A' }}</span>
              </div>
            </div>

            <!-- Product Description - Mobile optimized -->
            <div class="mb-6 md:mb-8 font-light prose text-sm md:text-base" v-html="product.shortDescription || product.description" />

            <hr class="my-4 md:my-6" />

            <!-- Product Form - Mobile optimized -->
            <form @submit.prevent="addToCart(selectProductInput)">
              <AttributeSelections
                v-if="isVariableProduct && product.attributes && product.variations"
                class="mt-4 mb-6 md:mb-8"
                :attributes="product.attributes.nodes"
                :defaultAttributes="product.defaultAttributes"
                :variations="product.variations.nodes"
                @attrs-changed="updateSelectedVariations" />
              
              <!-- Mobile: Fixed bottom bar, Desktop: Static -->
              <div
                v-if="isVariableProduct || isSimpleProduct"
                class="fixed bottom-0 left-0 z-10 flex items-center w-full gap-4 p-4 mt-12 bg-white md:static md:bg-transparent bg-opacity-90 md:p-0 md:mt-0">
                <input
                  v-model="quantity"
                  type="number"
                  min="1"
                  aria-label="Quantity"
                  class="bg-white border rounded-lg flex text-left p-2.5 w-20 gap-4 items-center justify-center focus:outline-none" />
                <AddToCartButton class="flex-1 w-full md:max-w-xs" :disabled="disabledAddToCart" :class="{ loading: isUpdatingCart }" />
              </div>
              
              <a
                v-if="isExternalProduct && product.externalUrl"
                :href="product.externalUrl"
                target="_blank"
                class="rounded-lg flex font-bold bg-gray-800 text-white text-center min-w-[150px] p-2.5 gap-4 items-center justify-center focus:outline-none w-full md:w-auto">
                {{ product?.buttonText || 'View product' }}
              </a>
            </form>

            <!-- Product Categories - Mobile optimized -->
            <div v-if="storeSettings.showProductCategoriesOnSingleProduct && product.productCategories">
              <div class="grid gap-2 my-4 md:my-8 text-sm">
                <div class="flex items-center gap-2">
                  <span class="text-gray-400">{{ $t('messages.shop.category', 2) }}:</span>
                  <div class="product-categories">
                    <NuxtLink
                      v-for="category in product.productCategories.nodes"
                      :key="category.databaseId"
                      :to="`${productCategoryPermallink}${decodeURIComponent(category?.slug || '')}`"
                      class="hover:text-primary"
                      :title="category.name"
                      >{{ category.name }}<span class="comma">, </span>
                    </NuxtLink>
                  </div>
                </div>
              </div>
              <hr class="my-4 md:my-6" />
            </div>

            <!-- Wishlist and Share buttons - Mobile optimized -->
            <div class="flex flex-wrap gap-4 mb-8 md:mb-0">
              <WishlistButton :product />
              <ShareButton :product />
            </div>
          </div>
        </div>
        
        <!-- Product Tabs - Mobile optimized -->
        <div v-if="product.description || product.reviews" class="my-16 md:my-32">
          <ProductTabs :product />
        </div>
        
        <!-- Related Products - Mobile optimized -->
        <div class="my-16 md:my-32" v-if="product.related && storeSettings.showRelatedProducts">
          <div class="mb-4 text-lg md:text-xl font-semibold">{{ $t('messages.shop.youMayLike') }}</div>
          <LazyProductCarousel :products="product.related.nodes" />
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.product-categories > a:last-child .comma {
  display: none;
}

input[type='number']::-webkit-inner-spin-button {
  opacity: 1;
}
</style>



