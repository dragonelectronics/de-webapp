<script setup lang="ts">
import { TaxonomyEnum } from '#woo';
import ResetFiltersButton from './ResetFiltersButton.vue';
import { APPLIANCE_SIZE_FILTER_KEY, isApplianceSizeCategorySlug } from '~/utils/appliance-size-filter';

const { isFiltersActive, setCategoryTerms, getSelectedCategories, getFilter, setFilter } = useFiltering();
const { removeBodyClass } = useHelpers();
const runtimeConfig = useRuntimeConfig();
const appConfig = useAppConfig() as any;
const storeSettings = appConfig?.storeSettings ?? {};
const { allProducts } = useProducts();

// hide-categories: hide full category tree (category pages / curated listings)
// showListingSubcategories: subcategory checkboxes scoped to products in the current listing (e.g. /nov-pick)
// hideBrandFilter: hide brand filter on brand page (already filtered by brand)
const { hideCategories, hideBrandFilter, showListingSubcategories } = defineProps({
  hideCategories: { type: Boolean, default: false },
  hideBrandFilter: { type: Boolean, default: false },
  showListingSubcategories: { type: Boolean, default: false },
});

// Include brand (pa_brand) and size (pa_size) attributes; fall back to string enums when necessary
// Revert to known-good taxonomies to avoid breaking the panel if brand isn't exposed yet
const { data } = await useAsyncGql('getAllTerms', { taxonomies: [
  TaxonomyEnum.PRODUCTCATEGORY,
  'PASIZE' as any,
] });
const terms = data.value?.terms?.nodes || [];

// Get brands directly from productBrands query
const { data: brandsData } = await useAsyncGql('getProductBrands');
const availableBrands = computed(() => {
  const allBrands = brandsData.value?.productBrands?.nodes?.map((brand: any) => ({
    name: brand.name,
    slug: brand.slug,
    count: brand.count
  })) || [];
  
  // Scope brands to products currently in the listing (category / curated promo pages)
  if (hideCategories && allProducts.value?.length > 0) {
    const brandsInCategory = new Map<string, { name: string; slug: string; count: number }>();
    
    allProducts.value.forEach((product: Product) => {
      const brandTerm = product.terms?.nodes?.find((term: any) => 
        term.taxonomyName === 'product_brand' || term.taxonomyName === '_product_brand'
      );
      
      if (brandTerm && brandTerm.slug) {
        const existing = brandsInCategory.get(brandTerm.slug);
        if (existing) {
          existing.count++;
        } else {
          // Find brand info from all brands
          const brandInfo = allBrands.find(b => b.slug === brandTerm.slug);
          if (brandInfo) {
            brandsInCategory.set(brandTerm.slug, {
              name: brandInfo.name,
              slug: brandTerm.slug,
              count: 1
            });
          }
        }
      }
    });
    
    // Return only brands that have products in this category, with correct counts
    return Array.from(brandsInCategory.values());
  }
  
  // On main shop page, show all brands
  return allBrands;
});

// Filter out the product category terms
const productCategoryTerms = terms.filter((term) => term.taxonomyName === 'product_cat');

// Set the category terms in the filtering composable for hierarchy resolution
if (productCategoryTerms.length > 0) {
  setCategoryTerms(productCategoryTerms);
}

// Get current category from route (for category pages)
const route = useRoute();
const currentCategorySlug = route.params.categorySlug as string;

/** Main categories present in the current product list (curated promo pages). */
const listingSubcategories = computed(() => {
  if (!showListingSubcategories || !allProducts.value?.length) return [];

  const bySlug = new Map<string, { slug: string; name: string; count: number }>();

  allProducts.value.forEach((product: Product) => {
    const cats = product.productCategories?.nodes || [];
    const mains = cats.filter((cat: any) => cat?.slug && !cat?.parent?.node);
    const toCount = mains.length
      ? mains
      : cats
          .filter((cat: any) => cat?.parent?.node?.slug)
          .map((cat: any) => ({
            slug: cat.parent.node.slug,
            name: cat.parent.node.name || cat.parent.node.slug,
          }));

    // One count per product per main category
    const seen = new Set<string>();
    toCount.forEach((cat: any) => {
      if (!cat.slug || seen.has(cat.slug)) return;
      seen.add(cat.slug);
      const existing = bySlug.get(cat.slug);
      if (existing) {
        existing.count++;
      } else {
        bySlug.set(cat.slug, {
          slug: cat.slug,
          name: cat.name || cat.slug,
          count: 1,
        });
      }
    });
  });

  return Array.from(bySlug.values()).sort((a, b) => a.name.localeCompare(b.name));
});

// Get child categories of current category (when on category page)
const childCategories = computed(() => {
  if (!hideCategories || !currentCategorySlug) return [];
  
  // Find current category in terms
  const currentCategory = productCategoryTerms.find(term => term.slug === currentCategorySlug) as any;
  if (!currentCategory) return [];
  
  // Return children of current category, filtering out empty ones
  const children = (currentCategory as any).children?.nodes || [];
  const filteredChildren = children.filter((child: any) => child.count && child.count > 0);
  
  // Apply custom sorting if configured for this category
  const customSortOrder = (appConfig.categorySubcategorySort as Record<string, string[]>)?.[currentCategorySlug];
  if (customSortOrder && customSortOrder.length > 0) {
    // Create a map for quick lookup of sort order
    const sortOrderMap = new Map<string, number>();
    customSortOrder.forEach((name, index) => {
      sortOrderMap.set(name.toLowerCase().trim(), index);
    });
    
    // Sort children based on custom order
    return filteredChildren.sort((a: any, b: any) => {
      const aName = (a.name || '').toLowerCase().trim();
      const bName = (b.name || '').toLowerCase().trim();
      const aOrder = sortOrderMap.get(aName);
      const bOrder = sortOrderMap.get(bName);
      
      // If both are in custom order, sort by their order
      if (aOrder !== undefined && bOrder !== undefined) {
        return aOrder - bOrder;
      }
      // If only one is in custom order, prioritize it
      if (aOrder !== undefined) return -1;
      if (bOrder !== undefined) return 1;
      // If neither is in custom order, maintain original order (or sort alphabetically)
      return 0;
    });
  }
  
  // No custom sort order, return as-is
  return filteredChildren;
});

const showApplianceSizeFilter = computed(() => {
  const pageSlug = route.params.categorySlug as string | undefined;
  if (pageSlug && isApplianceSizeCategorySlug(pageSlug, productCategoryTerms)) return true;
  return getSelectedCategories().some((slug) => isApplianceSizeCategorySlug(slug, productCategoryTerms));
});

watch(showApplianceSizeFilter, (visible) => {
  if (visible || !getFilter(APPLIANCE_SIZE_FILTER_KEY).length) return;
  setFilter(APPLIANCE_SIZE_FILTER_KEY, []);
});

// Step 3: Use runtime config attributes for proper filtering
const globalProductAttributes = (runtimeConfig?.public?.GLOBAL_PRODUCT_ATTRIBUTES as WooNuxtFilter[]) || [];

// Build attributes from runtime config and ensure Brand is available even if not configured globally
const baseAttributes = globalProductAttributes
  .map((attr) => ({
    ...attr,
    terms: terms.filter((term) => term.taxonomyName === attr.slug),
  }))
  .filter((attr) => attr.terms && attr.terms.length > 0);

// Ensure Brand (pa_brand) attribute exists
const brandTerms = terms.filter((term) => term.taxonomyName === 'pa_brand');
const brandAttribute: WooNuxtFilter | null = brandTerms.length
  ? ({ slug: 'pa_brand', label: 'Brand', type: 'select', terms: brandTerms } as unknown as WooNuxtFilter)
  : null;

const allAttributes = brandAttribute ? [...baseAttributes, brandAttribute] : baseAttributes;

// Category-attribute mapping for conditional display
const categoryAttributeMapping: Record<string, string[]> = {
  'tv-audio': ['pa_size']
};

// Computed property to filter attributes based on selected categories
const filteredAttributes = computed(() => {
  const selectedCategories = getSelectedCategories();
  
  // If no categories are selected, show Brand (and any global attributes that don't require category mapping)
  if (!selectedCategories.length) {
    return allAttributes.filter((attr) => attr.slug === 'pa_brand');
  }
  
  // Filter attributes based on selected categories
  return allAttributes.filter(attr => {
    return selectedCategories.some(categorySlug => {
      const categoryAttributes = categoryAttributeMapping[categorySlug] || [];
      // Always allow Brand
      if (attr.slug === 'pa_brand') return true;
      return categoryAttributes.includes(attr.slug);
    });
  });
});
</script>

<template>
  <aside class="mt-8" id="filters">
    <OrderByDropdown class="block w-full md:hidden" />
    <div class="relative z-30 grid mb-12 space-y-4 divide-y pl-3">
      <OnSaleFilter />
      <PriceFilter />
      <CategoryFilter v-if="!hideCategories" :terms="productCategoryTerms" />
      <CategoryFilter v-if="hideCategories && childCategories.length > 0" :terms="childCategories" label="Subcategory" />
      <CategoryFilter
        v-if="showListingSubcategories && listingSubcategories.length > 0"
        :terms="listingSubcategories"
        label="Category"
        :show-count="true"
      />
      <SizeFilter v-if="showApplianceSizeFilter" :category-terms="productCategoryTerms" />
      <div v-if="!hideBrandFilter && availableBrands.length > 1" class="pt-4">
        <BrandFilter :brands="availableBrands" />
      </div>
      <div v-for="attribute in filteredAttributes" :key="attribute.slug">
        <ColorFilter v-if="attribute.slug == 'pa_color' || attribute.slug == 'pa_colour'" :attribute />
        <GlobalFilter v-else :attribute />
      </div>
      <LazyStarRatingFilter v-if="storeSettings.showReviews" />
      <ResetFiltersButton v-if="isFiltersActive" />
    </div>
    <!-- Category Banners Below Filters (shown in both desktop sidebar and mobile overlay) -->
    <CategoryBanners position="below-sidebar" />
  </aside>
  <div class="fixed inset-0 z-50 hidden bg-black opacity-25 filter-overlay" @click="removeBodyClass('show-filters')"></div>
</template>

<style lang="postcss">
.show-filters .filter-overlay {
  @apply block;
}
.show-filters {
  overflow: hidden;
}

#filters {
  @apply w-[280px];

  /* Large Desktop (1600px+): Non-sticky sidebar - scrolls with content */
  @media (min-width: 1600px) {
    @apply pr-4;
    
    /* Add subtle border for visual separation */
    border-right: 1px solid #e5e7eb;
    padding-right: 1rem;
  }

  /* Price slider styling - use exact same color as scrollbars */
  & .slider-connect {
    background-color: #c40653 !important;
  }

  /* Style handle only when active/focused to remove green hue */
  & .slider-handle:focus,
  & .slider-handle:active,
  & .slider-handle.slider-handle-active {
    border-color: #c40653 !important;
    box-shadow: 0 0 0 2px rgba(196, 6, 83, 0.2) !important;
  }

  &::-webkit-scrollbar {
    display: none;
  }
}

.price-input {
  @apply border rounded-xl outline-none leading-tight w-full p-2 transition-all;

  &.active {
    @apply border-gray-400 pl-6;
  }
}

/* Mobile and Tablet (below 1600px): Overlay filters */
@media (max-width: 1599px) {
  #filters {
    @apply bg-white h-full p-8 transform pl-2 transition-all ease-in-out bottom-0 left-4 -translate-x-[110vw] duration-300 overflow-auto fixed;

    box-shadow:
      -100px 0 0 white,
      -200px 0 0 white,
      -300px 0 0 white;
    z-index: 60;
  }

  .show-filters #filters {
    @apply transform-none;
  }
}
</style>
