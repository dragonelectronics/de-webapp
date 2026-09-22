<script lang="ts" setup>
import { StockStatusEnum, ProductTypesEnum, type AddToCartInput } from '#woo';
import { useSchemaOrg, defineProduct } from '#imports';
import { isLegacyModelProductPath } from '~/utils/legacy-url';
import '~/assets/css/single-product-table.css';

const route = useRoute();
const runtimeConfig = useRuntimeConfig();
const appConfig = useAppConfig() as any;
const storeSettings = appConfig?.storeSettings ?? {};
// Safe import of useHelpers with fallback
let helpers;
try {
  helpers = useHelpers();
} catch (error) {
  console.warn('useHelpers not available, using fallbacks');
  helpers = {
    arraysEqual: (a1: any[], a2: any[]) => JSON.stringify(a1) === JSON.stringify(a2),
    formatArray: (arr: any[]) => arr,
    checkForVariationTypeOfAny: () => []
  };
}
const { arraysEqual, formatArray, checkForVariationTypeOfAny } = helpers;
const { addToCart, addToCartWithAccessories, isUpdatingCart } = useCart();
const { 
  extractProductExtensions, 
  isAirConditioner,
  isSmallAppliance,
  requiresDeliveryOptions,
  getProductCategorySlug,
  calculateInstallationFee 
} = useProductExtensions();
const { t } = useI18n();
const slug = route.params.productSlug as string;

const productCategoryPermallink = runtimeConfig?.public?.PRODUCT_CATEGORY_PERMALINK || '/product-category/';

const { data } = await useAsyncGql('getProduct', { slug });
if (!data.value?.product) {
  const isLegacyModelUrl = isLegacyModelProductPath(route);
  throw showError({
    statusCode: 404,
    statusMessage: isLegacyModelUrl
      ? t('messages.errors.productDiscontinued.title')
      : t('messages.shop.productNotFound'),
    data: { variant: isLegacyModelUrl ? 'discontinued-product' : 'product-not-found' },
  });
}

const product = ref<Product>(data?.value?.product);

// Meta Pixel — ViewContent fires once per product page visit (client-only)
onMounted(() => {
  const { trackViewContent } = useMetaPixel();
  const p = product.value as any;
  trackViewContent({
    id: p?.databaseId,
    name: p?.name ?? '',
    price: p?.price ? String(p.price).replace(/[^0-9.]/g, '') : undefined,
    category: p?.productCategories?.nodes?.[0]?.name ?? '',
  });
});


const quantity = ref<number>(1);
const activeVariation = ref<Variation | null>(null);
const activeTab = ref<number>(0); // 0 for features, 1 for specs
const variation = ref<VariationAttribute[]>([]);
const showAllFeatures = ref<boolean>(false);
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

// Consolidated onMounted hook - defined later after all refs are declared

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

// Format date helper for arrival date
const formatArrivalDate = (dateString: string): string => {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
};

// Computed for arrival date from meta tag
const arrivalDate = computed(() => {
  if (!product.value?.metaData) return null;
  const noStockUntil = product.value.metaData.find((m: any) => m.key === '_no_stock_until');
  const noStockUntilDate = product.value.metaData.find((m: any) => m.key === '_no_stock_until_date');
  if (noStockUntil?.value === 'yes' && noStockUntilDate?.value) {
    return formatArrivalDate(noStockUntilDate.value);
  }
  return null;
});

// Computed for "Last on Display" meta tag
const isLastOnDisplay = computed(() => {
  if (!product.value?.metaData) return false;
  const lastOnDisplay = product.value.metaData.find((m: any) => m.key === '_last_on_display');
  return lastOnDisplay?.value === 'yes';
});

// Same rule as CommunicationTags / product cards (`_limited_stock` ACF meta)
const isLimitedStockMeta = computed(() => {
  const meta = product.value?.metaData;
  if (!meta) return false;
  const limited = meta.find((m: any) => m.key === '_limited_stock');
  return limited?.value === 'yes';
});

const disabledAddToCart = computed(() => {
  const isOutOfStock = stockStatus.value === StockStatusEnum.OUT_OF_STOCK;
  const isInvalidType = !type.value;
  const isCartUpdating = isUpdatingCart.value;
  const isValidActiveVariation = isVariableProduct.value ? !!activeVariation.value : true;
  return isInvalidType || isOutOfStock || isCartUpdating || !isValidActiveVariation;
});

// Add to cart functionality for sticky bar button (matching ProductCard behavior)
const isAddingToCartSticky = ref(false);
const addedToCartSticky = ref(false);

const handleAddToCartSticky = async () => {
  if (!type.value?.databaseId) return;
  
  isAddingToCartSticky.value = true;
  addedToCartSticky.value = false;
  
  try {
    // Check if we have accessories or installation fees or delivery
    const hasAccessories = selectedAccessories.value.length > 0;
    const hasAirconInstallation = installationFeeAmount.value > 0;
    const hasFlatInstallation = deliveryInstallationFee.value > 0;
    const hasDelivery = deliveryFeeAmount.value > 0;
    const hasRemovalCartAway = removalCartAwayFees.value.length > 0;
    
    if (hasAccessories || hasAirconInstallation || hasFlatInstallation || hasDelivery || hasRemovalCartAway) {
      // Prepare accessories data for GraphQL (includes removal/cart away fees as accessory items)
      const accessoriesForCart = [
        ...selectedAccessories.value.map(acc => ({ name: acc.name, price: acc.price })),
        ...removalCartAwayFees.value
      ];
      
      // Prepare installation fee data for GraphQL
      let installationFeeForCart = undefined;
      if (hasAirconInstallation) {
        installationFeeForCart = {
          name: `Installation Fee (${installationMeters.value}m)`,
          price: 0 // Server calculates based on meters in name
        };
      } else if (hasFlatInstallation) {
        installationFeeForCart = {
          name: deliveryInstallationName.value,
          price: deliveryInstallationFee.value
        };
      }
      
      // Prepare delivery fee data for GraphQL (not sent when delivery section is hidden)
      const deliveryFeeForCart = hasDelivery ? {
        floor: deliveryFloor.value,
        price: deliveryFeeAmount.value
      } : undefined;
      
      await addToCartWithAccessories(
        type.value.databaseId,
        quantity.value,
        accessoriesForCart,
        installationFeeForCart,
        deliveryFeeForCart
      );
    } else {
      await addToCart({
        productId: type.value.databaseId,
        quantity: quantity.value
      });
    }
    
    addedToCartSticky.value = true;
    
    // Reset the "Added" state after 2 seconds
    setTimeout(() => {
      addedToCartSticky.value = false;
    }, 2000);
  } catch (error) {
    console.error('Failed to add to cart:', error);
  } finally {
    isAddingToCartSticky.value = false;
  }
};

// Button text based on state (matching ProductCard)
const addToCartButtonTextSticky = computed(() => {
  if (addedToCartSticky.value) return 'Added!';
  if (isAddingToCartSticky.value) return 'Adding...';
  return t('messages.shop.addToCart');
});

// Add to cart functionality for form button (matching ProductCard behavior)
const isAddingToCartForm = ref(false);
const addedToCartForm = ref(false);

const handleAddToCartForm = async () => {
  if (!type.value?.databaseId) return;
  
  isAddingToCartForm.value = true;
  addedToCartForm.value = false;
  
  try {
    // Check if we have accessories or installation fees or delivery
    const hasAccessories = selectedAccessories.value.length > 0;
    const hasAirconInstallation = installationFeeAmount.value > 0;
    const hasFlatInstallation = deliveryInstallationFee.value > 0;
    const hasDelivery = deliveryFeeAmount.value > 0;
    const hasRemovalCartAway = removalCartAwayFees.value.length > 0;
    
    if (hasAccessories || hasAirconInstallation || hasFlatInstallation || hasDelivery || hasRemovalCartAway) {
      // Prepare accessories data for GraphQL (includes removal/cart away fees as accessory items)
      const accessoriesForCart = [
        ...selectedAccessories.value.map(acc => ({ name: acc.name, price: acc.price })),
        ...removalCartAwayFees.value
      ];
      
      // Prepare installation fee data for GraphQL
      let installationFeeForCart = undefined;
      if (hasAirconInstallation) {
        installationFeeForCart = {
          name: `Installation Fee (${installationMeters.value}m)`,
          price: 0 // Server calculates based on meters in name
        };
      } else if (hasFlatInstallation) {
        installationFeeForCart = {
          name: deliveryInstallationName.value,
          price: deliveryInstallationFee.value
        };
      }
      
      // Prepare delivery fee data for GraphQL (not sent when delivery section is hidden)
      const deliveryFeeForCart = hasDelivery ? {
        floor: deliveryFloor.value,
        price: deliveryFeeAmount.value
      } : undefined;
      
      await addToCartWithAccessories(
        type.value.databaseId,
        quantity.value,
        accessoriesForCart,
        installationFeeForCart,
        deliveryFeeForCart
      );
    } else {
      await addToCart({
        productId: type.value.databaseId,
        quantity: quantity.value
      });
    }
    
    addedToCartForm.value = true;
    
    // Reset the "Added" state after 2 seconds
    setTimeout(() => {
      addedToCartForm.value = false;
    }, 2000);
  } catch (error) {
    console.error('Failed to add to cart:', error);
  } finally {
    isAddingToCartForm.value = false;
  }
};

// Button text based on state for form button (matching ProductCard)
const addToCartButtonTextForm = computed(() => {
  if (addedToCartForm.value) return 'Added!';
  if (isAddingToCartForm.value) return 'Adding...';
  return t('messages.shop.addToCart');
});

const productModel = computed(() => product.value?.sku || null);

// Process features HTML to split into visible and hidden items
const processedFeaturesHtml = computed(() => {
  const html = product.value?.shortDescription || product.value?.description || '';
  if (!html) return { visibleHtml: '', hiddenHtml: '', totalItems: 0, hasMore: false };
  
  // Extract list items using regex
  const liRegex = /<li[^>]*>[\s\S]*?<\/li>/gi;
  const listItems = html.match(liRegex) || [];
  const totalItems = listItems.length;
  
  // If 4 or fewer items, return all as visible
  if (totalItems <= 4) {
    return { visibleHtml: html, hiddenHtml: '', totalItems, hasMore: false };
  }
  
  // Split into visible (first 4) and hidden (rest)
  const visibleItems = listItems.slice(0, 4);
  const hiddenItems = listItems.slice(4);
  
  // Get the wrapper tags (ul or ol)
  const wrapperMatch = html.match(/^<(ul|ol)([^>]*)>/i);
  const wrapperTag = wrapperMatch ? wrapperMatch[1] : 'ul';
  const wrapperAttrs = wrapperMatch ? wrapperMatch[2] : '';
  
  const visibleHtml = `<${wrapperTag}${wrapperAttrs}>${visibleItems.join('')}</${wrapperTag}>`;
  const hiddenHtml = `<${wrapperTag}${wrapperAttrs}>${hiddenItems.join('')}</${wrapperTag}>`;
  
  return { 
    visibleHtml, 
    hiddenHtml, 
    totalItems, 
    hasMore: true 
  };
});

// Extract full specs HTML blocks from WooCommerce meta data
// BTUfull, warranty, dimension, piping_length_elevation_limits, weight all contain ready-to-render HTML
const productSpecsHtml = computed(() => {
  const metaData = product.value?.metaData;
  if (!metaData) return {
    btu: null,
    warranty: null,
    dimension: null,
    pipingLengthElevationLimits: null,
    weight: null,
    refSpecs: null,
    airflowLevel: null,
  };

  const btuMeta = metaData.find((meta: any) => meta.key === 'BTUfull');
  const warrantyMeta = metaData.find((meta: any) => meta.key === 'warranty');
  const dimensionMeta = metaData.find((meta: any) => meta.key === 'dimension');
  const pipingLimitsMeta = metaData.find(
    (meta: any) => meta.key === 'piping_length_elevation_limits' || meta.key === '_piping_length_elevation_limits',
  );
  const weightMeta = metaData.find((meta: any) => meta.key === 'weight_specs');
  const refSpecsMeta = metaData.find((meta: any) => meta.key === '_ref_specs' || meta.key === 'ref_specs');
  const airflowLevelMeta = metaData.find((meta: any) => meta.key === '_airflow_level' || meta.key === 'airflow_level');

  return {
    btu: btuMeta?.value || null,
    warranty: warrantyMeta?.value || null,
    dimension: dimensionMeta?.value || null,
    pipingLengthElevationLimits: pipingLimitsMeta?.value || null,
    weight: weightMeta?.value || null,
    refSpecs: refSpecsMeta?.value || null,
    airflowLevel: airflowLevelMeta?.value || null,
  };
});

// Build ordered specs sections so we can style the first one differently
const specsSections = computed(() => {
  const sections: Array<{ key: string; label: string; icon: string; html: string; showLink?: boolean }> = [];
  const categorySlug = getProductCategorySlug(product.value);
  const isRefrigerator = ['refrigerator', 'refrigerator-freezer'].includes(categorySlug);
  const isHood = categorySlug === 'kitchen-hood';

  if (productSpecsHtml.value.btu) {
    sections.push({
      key: 'btu',
      label: 'BTU Capacity',
      icon: 'ph:thermometer-simple',
      html: productSpecsHtml.value.btu as string,
    });
  }

  if (isRefrigerator && productSpecsHtml.value.refSpecs) {
    sections.push({
      key: 'refSpecs',
      label: 'Net Capacity',
      icon: 'ph:drop',
      html: productSpecsHtml.value.refSpecs as string,
    });
  }

  if (isHood && productSpecsHtml.value.airflowLevel) {
    sections.push({
      key: 'airflowLevel',
      label: 'Operating Level',
      icon: 'ph:speaker-high',
      html: productSpecsHtml.value.airflowLevel as string,
    });
  }

  if (productSpecsHtml.value.dimension) {
    sections.push({
      key: 'dimension',
      label: 'Dimensions',
      icon: 'ph:ruler',
      html: productSpecsHtml.value.dimension as string,
    });
  }

  if (productSpecsHtml.value.weight) {
    sections.push({
      key: 'weight',
      label: 'Weight',
      icon: 'ph:scales',
      html: productSpecsHtml.value.weight as string,
    });
  }

  if (productSpecsHtml.value.pipingLengthElevationLimits) {
    sections.push({
      key: 'pipingLengthElevationLimits',
      label: 'Piping Length and Elevation Limits',
      icon: 'ph:arrows-out-line-vertical',
      html: productSpecsHtml.value.pipingLengthElevationLimits as string,
    });
  }

  if (productSpecsHtml.value.warranty) {
    sections.push({
      key: 'warranty',
      label: 'Warranty Period',
      icon: 'ph:shield-check',
      html: productSpecsHtml.value.warranty as string,
      showLink: true,
    });
  }

  return sections;
});

// Extract product documents (owner manual & energy certificate) from metaData
const productDocuments = ref<any>(null);

// Product extensions (accessories and installation fees)
const productExtensions = ref<any>(null);
const selectedAccessories = ref<any[]>([]);
const installationFeeAmount = ref(0);
const installationMeters = ref(0);
const isLoadingExtensions = ref(false);

// Delivery options state (includes flat installation for kitchen hood, refrigerator, washing machine)
const deliveryInstallationFee = ref(0);
const deliveryInstallationName = ref('');
const deliveryFloor = ref('Ground Floor');
const deliveryFeeAmount = ref(0);

// Check if this is an air conditioner product
const showInstallationCalculator = computed(() => {
  return isAirConditioner(product.value) && productExtensions.value?.installation_fee;
});

// Show removal/cart away fee notice for aircons (both fees) and all appliances except small appliance (cart away only)
const showRemovalCartAwaySection = computed(() => {
  return product.value && !isSmallAppliance(product.value);
});

// Check if this product requires delivery options and/or flat installation
const showDeliveryOptions = computed(() => {
  return requiresDeliveryOptions(product.value) &&
         (productExtensions.value?.flat_installation_fee || productExtensions.value?.delivery_options);
});

// Check if this is an EOL (End of Life) product - Mobile or Laptop
const isEOLProduct = computed(() => {
  if (!product.value?.productCategories?.nodes) return false;
  
  return product.value.productCategories.nodes.some((category: any) => 
    category.slug === 'mobile' || 
    category.slug === 'mobiles' || 
    category.slug === 'laptop' || 
    category.slug === 'laptops' ||
    category.slug === 'smartphones' ||
    category.slug === 'notebooks'
  );
});

// Extract product extensions - will be called in consolidated onMounted

// Handle accessories selection change
const handleAccessoriesChange = (accessories: any[]) => {
  selectedAccessories.value = accessories;
};

// Handle installation fee change (for aircon)
const handleInstallationChange = (fee: number, meters: number) => {
  installationFeeAmount.value = fee;
  installationMeters.value = meters;
};

// Handle delivery options change (includes flat installation for kitchen hood, refrigerator, washing machine)
const handleDeliveryChange = (installFee: number, installName: string, floor: string, delivFee: number) => {
  deliveryInstallationFee.value = installFee;
  deliveryInstallationName.value = installName;
  deliveryFloor.value = floor;
  deliveryFeeAmount.value = delivFee;
};

// Removal / cart away fee selection (sent to cart as accessories)
const removalCartAwayFees = ref<Array<{ name: string; price: number }>>([]);
const handleRemovalCartAwayChange = (items: Array<{ name: string; price: number }>) => {
  removalCartAwayFees.value = items;
};

// Calculate total price including accessories, installation, delivery, and removal/cart away
const totalPrice = computed(() => {
  const basePrice = parseFloat((type.value?.salePrice || type.value?.regularPrice || '0').replace(/[^0-9.]/g, ''));
  const accessoriesTotal = selectedAccessories.value.reduce((sum, acc) => sum + acc.price, 0);
  const installationTotal = installationFeeAmount.value || 0;
  const deliveryInstallTotal = deliveryInstallationFee.value || 0;
  const deliveryTotal = deliveryFeeAmount.value || 0;
  const removalCartAwayTotal = removalCartAwayFees.value.reduce((sum, item) => sum + item.price, 0);
  return basePrice + accessoriesTotal + installationTotal + deliveryInstallTotal + deliveryTotal + removalCartAwayTotal;
});

// Format total price for display
const formattedTotalPrice = computed(() => {
  return `Rs ${totalPrice.value.toLocaleString()}`;
});

// Sale end date — shown when the product has an active sale with a scheduled end
const saleEndDate = computed(() => {
  const dateTo = product.value?.dateOnSaleTo;
  if (!dateTo || !type.value?.salePrice) return null;
  const end = new Date(dateTo);
  if (isNaN(end.getTime())) return null;
  if (end.getTime() < Date.now()) return null;
  return end;
});

const formattedSaleEndDate = computed(() => {
  if (!saleEndDate.value) return null;
  const day = String(saleEndDate.value.getDate()).padStart(2, '0');
  const month = saleEndDate.value.toLocaleDateString('en-US', { month: 'short' });
  const year = saleEndDate.value.getFullYear();
  return `${day} ${month} ${year}`;
});

// Whether the effective price is non-zero (hides all price UI when 0)
const hasPrice = computed(() => {
  const price = parseFloat((type.value?.salePrice || type.value?.regularPrice || '0').replace(/[^0-9.]/g, ''));
  return price > 0;
});

// Discount percentage (base product only, for display in title bar)
const discountPercent = computed(() => {
  if (!type.value?.salePrice || !type.value?.regularPrice) return null;
  const regular = parseFloat(String(type.value.regularPrice).replace(/[^0-9.]/g, ''));
  const sale = parseFloat(String(type.value.salePrice).replace(/[^0-9.]/g, ''));
  if (regular <= 0) return null;
  return Math.round((1 - sale / regular) * 100);
});

// Structured data (Product schema for rich results)
const { stripHtml } = useHelpers();
const schemaPrice = computed(() => parseFloat((type.value?.salePrice || type.value?.regularPrice || '0').replace(/[^0-9.]/g, '')));
const schemaAvailability = computed(() => {
  const s = type.value?.stockStatus;
  if (s === StockStatusEnum.IN_STOCK || s === StockStatusEnum.ON_BACKORDER) return 'https://schema.org/InStock';
  return 'https://schema.org/OutOfStock';
});
const schemaBrand = computed(() => {
  const cats = product.value?.productCategories?.nodes;
  const topCat = cats?.find((c: any) => !c.parent?.node) || cats?.[0];
  return (topCat as any)?.name || 'Dragon Electronics';
});

useSchemaOrg([
  defineProduct({
    name: product.value.name || '',
    description: stripHtml(product.value.shortDescription || product.value.description || ''),
    image: product.value.image?.sourceUrl ? [product.value.image.sourceUrl] : [],
    sku: product.value.sku || undefined,
    brand: { '@type': 'Brand', name: schemaBrand.value },
    offers: [{
      '@type': 'Offer',
      price: schemaPrice.value,
      priceCurrency: 'MUR',
      availability: schemaAvailability.value,
      itemCondition: 'https://schema.org/NewCondition',
      url: `${runtimeConfig.public.FRONT_END_URL}${route.path}`,
    }],
  }),
]);

// Get category slugs for fetching related products from same category
const categorySlugs = computed(() => {
  return product.value?.productCategories?.nodes?.map((cat: any) => cat.slug) || [];
});

// Fetch related products at setup level (SSR-visible for internal linking)
const relatedProducts = ref<Product[]>([]);
if (categorySlugs.value.length > 0) {
  try {
    const { data: relatedData } = await useAsyncGql('getProducts', {
      slug: categorySlugs.value,
      first: 8,
      exclude: [product.value.databaseId],
      orderby: 'DATE'
    });
    if (relatedData.value?.products?.nodes) {
      relatedProducts.value = relatedData.value.products.nodes
        .filter((p: Product) => p.databaseId !== product.value.databaseId)
        .slice(0, 4);
    }
  } catch (error) {
    console.error('Failed to fetch related products:', error);
  }
}

// Client-only enrichment (stock refresh, extensions, documents)
onMounted(async () => {
  // 1. Fetch and merge live stock status
  try {
    const { product: stockProduct } = await GqlGetStockStatus({ slug });
    if (stockProduct) mergeLiveStockStatus(stockProduct as Product);
  } catch (error: any) {
    const errorMessage = error?.gqlErrors?.[0].message;
    if (errorMessage) console.error(errorMessage);
  }

  // 2. Extract product extensions
  if (product.value) {
    isLoadingExtensions.value = true;
    try {
      productExtensions.value = extractProductExtensions(product.value);
    } catch (error) {
      console.error('Failed to extract product extensions:', error);
    } finally {
      isLoadingExtensions.value = false;
    }
  }

  // 2b. Extract product documents from metaData
  if (product.value?.metaData) {
    try {
      // Owner manual
      const ownerManualSource = product.value.metaData.find((m: any) => m.key === '_owner_manual_source')?.value;
      const ownerManualExternalUrl = product.value.metaData.find((m: any) => m.key === '_owner_manual_external_url')?.value;
      
      // Energy certificate (attachment ID)
      const energyCertificateId = product.value.metaData.find((m: any) => m.key === '_energy_certificate_attachment_id')?.value;
      
      // Energy efficiency label (EEI_image_url)
      const energyLabelUrl = product.value.metaData.find((m: any) => m.key === 'EEI_image_url')?.value;

      // Delivery checklist (attachment ID)
      const deliveryChecklistId = product.value.metaData.find((m: any) => m.key === '_delivery_checklist_attachment_id')?.value;

      const documents: any = {};
      
      // Handle owner manual - external URL
      if (ownerManualSource === 'external' && ownerManualExternalUrl) {
        documents.ownerManual = { url: ownerManualExternalUrl };
      }
      
      // Handle energy certificate - fetch from media library
      if (energyCertificateId) {
        try {
          const { data: mediaData } = await useAsyncGql('getMediaItem', { id: energyCertificateId });
          const certUrl = mediaData.value?.mediaItem?.mediaItemUrl || mediaData.value?.mediaItem?.sourceUrl;
          if (certUrl) {
            documents.energyCertificate = { url: certUrl };
          }
        } catch (error) {
          console.error('Failed to fetch energy certificate:', error);
        }
      }
      
      // Handle energy efficiency label - direct URL
      if (energyLabelUrl) {
        documents.energyEfficiencyLabel = { url: energyLabelUrl };
      }

      // Handle delivery checklist - fetch from media library
      if (deliveryChecklistId) {
        try {
          const { data: mediaData } = await useAsyncGql('getMediaItem', { id: deliveryChecklistId });
          const checklistUrl = mediaData.value?.mediaItem?.mediaItemUrl || mediaData.value?.mediaItem?.sourceUrl;
          if (checklistUrl) {
            documents.deliveryChecklist = {
              url: checklistUrl,
              title: mediaData.value?.mediaItem?.title || 'Delivery Checklist',
            };
          }
        } catch (error) {
          console.error('Failed to fetch delivery checklist:', error);
        }
      }

      // Only set if we have at least one document
      if (Object.keys(documents).length > 0) {
        productDocuments.value = documents;
      }
    } catch (error) {
      console.error('Failed to extract product documents:', error);
    }
  }

});
</script>

<template>
  <div class="container flex flex-col min-h-screen">
    <!-- Breadcrumb — SSR-visible for crawlers and internal linking -->
    <Breadcrumb 
      v-if="storeSettings.showBreadcrumbOnSingleProduct" 
      :product 
      class="flex text-sm leading-none text-gray-400 gap-1 items-center mb-6 px-4 md:px-0"
      style="padding: 20px 20px 0px 0px; margin-left: 5%; width: 90%;" />

    <!-- Sticky Title Bar — visible at 1000px+ (custom breakpoint, see scoped CSS) -->
    <ClientOnly>
      <div
        class="sticky-title-bar items-center justify-between"
        style="
          background-color: #f5f5f5;
          padding: 10px 24px;
          border-radius: 60px;
          position: sticky;
          top: 10px;
          width: 100%;
          z-index: 39;
          margin-bottom: 16px;
          margin-top: 10px;
        ">
        <!-- Product Title -->
        <div class="flex-1 min-w-0 mr-6">
          <div class="sticky-bar-heading text-base font-semibold leading-snug truncate" aria-hidden="true">
            {{ type.name }}
            <LazyWPAdminLink :link="`/wp-admin/post.php?post=${product.databaseId}&action=edit`">Edit</LazyWPAdminLink>
          </div>
          <div v-if="productModel" class="sticky-bar-model text-xs text-gray-500 uppercase font-bold mt-0.5">
            MODEL {{ productModel }}
          </div>
        </div>

        <!-- Pricing and Add to Cart -->
        <div class="flex items-center gap-4 flex-shrink-0">
          <div v-if="hasPrice" class="flex items-center gap-3">
            <!-- Savings block (sale items only) -->
            <div v-if="type.salePrice && type.regularPrice" class="sticky-bar-savings flex flex-col gap-0 text-sm">
              <span
                v-if="discountPercent"
                class="inline-block w-fit px-1.5 py-0.5 text-xs font-bold text-white rounded mb-0.5"
                style="background-color: #ff0000;"
              >
                {{ discountPercent }}%
              </span>
              <span class="font-semibold leading-tight" style="color: #ff0000;">
                Discount Rs {{ (parseFloat(type.regularPrice.replace(/[^0-9.]/g, '')) - parseFloat(type.salePrice.replace(/[^0-9.]/g, ''))).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }}
              </span>
              <span class="text-gray-500 font-semibold leading-tight whitespace-nowrap">
                Retail <span class="line-through">Rs {{ type.regularPrice ? parseFloat(type.regularPrice.replace(/[^0-9.]/g, '')).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '' }}</span>
              </span>
            </div>
            <!-- Main price -->
            <div class="flex flex-col">
              <span v-if="type.salePrice" class="sticky-bar-promo text-xs font-bold uppercase tracking-wide leading-tight" style="color: #ff0000;">Promo</span>
              <span
                class="sticky-bar-main-price text-xl font-bold leading-none"
                :style="{ color: type.salePrice ? '#ff0000' : '#1f2937' }">
                Rs {{ totalPrice.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }}
              </span>
              <span v-if="type.salePrice && formattedSaleEndDate" class="text-xs text-accent font-bold leading-tight mt-0.5">
                Valid until {{ formattedSaleEndDate }} <br> or while stock lasts
              </span>
              <span v-else-if="type.salePrice" class="text-xs text-accent font-bold leading-tight mt-0.5">
                While stock lasts
              </span>
            </div>
          </div>
          <button
            v-if="isVariableProduct || isSimpleProduct"
            type="button"
            @click="handleAddToCartSticky"
            class="rounded-full bg-accent hover:bg-accent-dark text-white flex items-center justify-center w-11 h-11 flex-shrink-0 focus:outline-none disabled:bg-gray-400 disabled:hover:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 active:scale-95 hover:scale-105 shadow-md hover:shadow-lg relative"
            :disabled="disabledAddToCart || isAddingToCartSticky">
            <Icon v-if="!isAddingToCartSticky" name="mdi:cart-plus" size="22" />
            <LoadingIcon v-if="isAddingToCartSticky" stroke="4" size="18" color="#fff" class="absolute" />
          </button>
        </div>
      </div>
    </ClientOnly>

    <main class="container relative py-6 xl:max-w-7xl px-4 md:px-0">
      <div v-if="product">
        <SEOHead :info="product" />

        <!-- Mobile-first layout: Stack vertically on mobile, side-by-side on desktop -->
        <div class="flex flex-col gap-6 md:gap-10 md:flex-row md:justify-between lg:gap-24">
          <!-- Product Image Gallery - Full width on mobile -->
          <div class="w-full md:w-1/2">
            <div class="sticky top-24 w-full relative">
              <!-- Energy Efficiency Badge Overlay -->
              <EnergyEfficiencyBadge :product="product" />
              
              <ClientOnly>
                <LazyProductImageGalleryNoSale
                  v-if="product.image"
                  class="w-full"
                  :main-image="product.image"
                  :gallery="product.galleryImages!"
                  :node="type"
                  :activeVariation="activeVariation || {}" />
                <template #fallback>
                  <div v-if="product.image" class="aspect-square w-full rounded-xl overflow-hidden">
                    <img
                      class="rounded-xl object-contain w-full h-full"
                      :src="product.image.sourceUrl"
                      :alt="product.image.altText || type.name"
                      :title="product.image.title || type.name"
                      fetchpriority="high"
                      loading="eager" />
                  </div>
                </template>
              </ClientOnly>
              <NuxtImg v-if="!product.image" class="relative w-full skeleton" src="/images/placeholder.jpg" :alt="product?.name || 'Product'" />
            </div>
          </div>

          <!-- Product Details - Full width on mobile, constrained on desktop -->
          <div class="w-full md:lg:max-w-md xl:max-w-lg md:py-2">
            <!-- Product title — only shown below 1000px (sticky title handles 1000px+) -->
            <div class="mobile-product-title mb-3 px-1">
              <h1 class="text-xl font-semibold leading-snug">{{ type.name }}</h1>
              <div v-if="productModel" class="text-xs text-gray-500 uppercase font-bold mt-0.5">MODEL {{ productModel }}</div>
            </div>

            <!-- SKU - Mobile optimized -->
            <div class="grid gap-2 text-sm empty:hidden" style="padding-left: 0.65rem;">
              <div class="flex items-center gap-2" v-if="storeSettings.showSKU && product.sku && !productModel">
                <span class="text-gray-400">{{ $t('messages.shop.sku') }}: </span>
                <span>{{ product.sku || 'N/A' }}</span>
              </div>
            </div>

            <!-- Product Description with Features and Specs Tabs - Mobile optimized -->
            <div class="mb-6 md:mb-8">
              <nav class="border-b flex gap-4 md:gap-8 tabs-inline">
                <button type="button" :class="activeTab === 0 ? 'active' : ''" @click.prevent="activeTab = 0">Key Features</button>
                <button type="button" :class="activeTab === 1 ? 'active' : ''" @click.prevent="activeTab = 1">Dimensions & Specs</button>
              </nav>
              
              <div class="tab-contents-inline">
                <!-- Features tab - shows short description -->
                <div v-if="activeTab === 0" class="mt-4">
                  <div class="font-light prose text-sm md:text-base">
                    <!-- Always visible items -->
                    <div v-html="processedFeaturesHtml.visibleHtml" />
                    
                    <!-- Collapsible items with transition -->
                    <Transition name="expand">
                      <div v-if="showAllFeatures" v-html="processedFeaturesHtml.hiddenHtml" />
                    </Transition>
                  </div>
                  
                  <!-- Show More/Less Button -->
                  <button
                    v-if="processedFeaturesHtml.hasMore"
                    @click="showAllFeatures = !showAllFeatures"
                    class="mt-4 text-primary hover:text-primary-dark font-semibold text-sm flex items-center gap-1 transition-colors duration-200"
                  >
                    <span>{{ showAllFeatures ? 'Show Less' : `Show More (${processedFeaturesHtml.totalItems - 4} more)` }}</span>
                    <Icon :name="showAllFeatures ? 'ion:chevron-up' : 'ion:chevron-down'" size="18" />
                  </button>
                  
                  <!-- Warranty Table in Features Tab -->
                  <div v-if="productSpecsHtml.warranty" class="mt-6 pt-6 border-t">
                    <div class="flex items-center gap-2 mb-2 text-gray-800 font-semibold text-sm md:text-base">
                      <Icon name="ph:shield-check" class="w-5 h-5 text-accent" />
                      <span>Warranty Period</span>
                    </div>
                    <div class="font-light prose text-sm md:text-base" v-html="productSpecsHtml.warranty" />
                    
                    <!-- Warranty T&C link -->
                    <NuxtLink
                      to="/terms-and-conditions#warranty"
                      class="inline-flex items-center gap-1 text-xs text-gray-600 hover:text-primary mt-2 transition-colors"
                    >
                      <Icon name="ion:document-text-outline" size="14" />
                      <span>View Warranty Terms & Conditions</span>
                    </NuxtLink>
                  </div>
                </div>
                
                <!-- Specs tab - labeled HTML blocks; first visible section has no separator -->
                <div
                  v-if="activeTab === 1 && specsSections.length"
                  class="font-light prose text-sm md:text-base mt-4 space-y-6"
                >
                  <div
                    v-for="(section, index) in specsSections"
                    :key="section.key"
                    :class="[
                      index === 0 ? 'pt-1' : 'pt-2'
                    ]"
                  >
                    <div class="flex items-center gap-2 mb-2 text-gray-800 font-semibold text-sm md:text-base">
                      <Icon :name="section.icon" class="w-5 h-5 text-accent" />
                      <span>{{ section.label }}</span>
                    </div>
                    <div v-html="section.html" />
                    
                    <!-- Warranty T&C link -->
                    <NuxtLink
                      v-if="section.showLink"
                      to="/terms-and-conditions#warranty"
                      class="inline-flex items-center gap-1 text-xs text-gray-600 hover:text-primary mt-2 transition-colors"
                    >
                      <Icon name="ion:document-text-outline" size="14" />
                      <span>View Warranty Terms & Conditions</span>
                    </NuxtLink>
                  </div>
                </div>
              </div>
            </div>
            <!-- Product Form - Mobile optimized -->
            <form @submit.prevent="handleAddToCartForm">
              <AttributeSelections
                v-if="isVariableProduct && product.attributes && product.variations"
                class="mt-4 mb-6 md:mb-8"
                :attributes="product.attributes.nodes"
                :defaultAttributes="product.defaultAttributes"
                :variations="product.variations.nodes"
                @attrs-changed="updateSelectedVariations" />

              <!-- Product Accessories -->
              <ProductAccessories
                v-if="productExtensions?.product_accessories?.length > 0"
                :accessories="productExtensions.product_accessories"
                @accessories-changed="handleAccessoriesChange"
                class="mb-6 md:mb-8"
              />

              <!-- Installation Calculator for Air Conditioners -->
              <InstallationCalculator
                v-if="showInstallationCalculator"
                :installation-fee="productExtensions.installation_fee"
                @installation-changed="handleInstallationChange"
                class="mb-6 md:mb-8"
              />

              <!-- Delivery Options for TV, Kitchen Hood, Refrigerator, Washing Machine -->
              <DeliveryOptions
                v-if="showDeliveryOptions"
                :installation-fee="productExtensions.flat_installation_fee"
                :delivery-options="productExtensions.delivery_options"
                :delivery-checklist="productDocuments?.deliveryChecklist"
                @delivery-changed="handleDeliveryChange"
                class="mb-6 md:mb-8"
              />

              <!-- Removal and cart away fee (aircons: both; other appliances except small: cart away only) -->
              <RemovalAndCartAwayFee
                v-if="showRemovalCartAwaySection && productExtensions?.removal_cartaway_fees"
                :product="product"
                :fees="productExtensions?.removal_cartaway_fees"
                @selection-changed="handleRemovalCartAwayChange"
                class="mb-6 md:mb-8"
              />

              <!-- Hire Purchase Calculator -->
              <HirePurchaseCalculator
                v-if="totalPrice >= 1000"
                :total-price="totalPrice"
                :is-e-o-l-product="isEOLProduct"
                class="mb-6 md:mb-8"
              />

              <!-- Product Resources -->
              <ProductResources
                v-if="productDocuments"
                :resources="productDocuments"
                class="mb-6 md:mb-8"
              />

              <!-- Stock Status with dot indicator -->
              <div class="flex items-center gap-2 mb-4 text-sm font-medium">
                <!-- Last on Display overrides normal stock status -->
                <template v-if="isLastOnDisplay">
                  <span class="w-2.5 h-2.5 rounded-full bg-violet-500"></span>
                  <span class="text-violet-600">Last on Display</span>
                </template>
                <!-- Normal stock status -->
                <template v-else>
                  <span 
                    class="w-2.5 h-2.5 rounded-full"
                    :class="{
                      'bg-green-500': stockStatus === StockStatusEnum.IN_STOCK,
                      'bg-red-500': stockStatus === StockStatusEnum.OUT_OF_STOCK,
                      'bg-yellow-500': stockStatus === StockStatusEnum.ON_BACKORDER
                    }"
                  ></span>
                  <span 
                    class="inline-flex flex-wrap items-center gap-x-2 gap-y-1"
                    :class="{
                      'text-green-600': stockStatus === StockStatusEnum.IN_STOCK,
                      'text-red-600': stockStatus === StockStatusEnum.OUT_OF_STOCK,
                      'text-yellow-600': stockStatus === StockStatusEnum.ON_BACKORDER
                    }"
                  >
                    <template v-if="stockStatus === StockStatusEnum.IN_STOCK">
                      <span>{{ $t('messages.shop.inStock') }}</span>
                      <span
                        v-if="isLimitedStockMeta"
                        class="rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide bg-amber-400 text-red-600 shadow-sm">
                        Limited Stock
                      </span>
                    </template>
                    <template v-else-if="stockStatus === StockStatusEnum.OUT_OF_STOCK">
                      {{ $t('messages.shop.outOfStock') }}
                      <span v-if="arrivalDate" class="text-gray-600"> - Arrival on or about {{ arrivalDate }}</span>
                    </template>
                    <template v-else-if="stockStatus === StockStatusEnum.ON_BACKORDER">{{ $t('messages.shop.onBackorder') }}</template>
                  </span>
                </template>
              </div>
              
              <!-- Mobile/Tablet: Fixed bottom bar (< 1000px), Desktop: Static (see scoped CSS) -->
              <div
                v-if="isVariableProduct || isSimpleProduct"
                class="bottom-bar-container fixed bottom-0 left-0 z-10 flex items-center w-full gap-3 p-4 mt-12 bg-white bg-opacity-90">

                <!-- Price block — hidden at 1000px+ via scoped CSS -->
                <div v-if="hasPrice" class="bottom-bar-price flex flex-col flex-1 min-w-0">
                  <!-- Sale / Promo -->
                  <template v-if="type.salePrice && type.regularPrice">
                    <span class="text-xs font-bold uppercase tracking-wide leading-tight" style="color: #ff0000;">Promo</span>
                    <span class="text-sm font-bold leading-none" style="color: #ff0000;">
                      Rs {{ totalPrice.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }}
                    </span>
                    <span class="text-xs text-gray-400 line-through leading-none">
                      Rs {{ parseFloat(type.regularPrice.replace(/[^0-9.]/g, '')).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }}
                    </span>
                    <span v-if="formattedSaleEndDate" class="text-[10px] text-accent font-bold leading-tight">
                      Valid until {{ formattedSaleEndDate }} <br> or while stock lasts
                    </span>
                    <span v-else class="text-[10px] text-accent font-bold leading-tight">
                      While stock lasts
                    </span>
                  </template>
                  <!-- Regular price -->
                  <template v-else>
                    <span class="text-sm font-bold leading-none text-gray-900">
                      Rs {{ totalPrice.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') }}
                    </span>
                  </template>
                </div>

                <input
                  v-model="quantity"
                  type="number"
                  min="1"
                  aria-label="Quantity"
                  class="bg-white border rounded-lg flex text-left p-2.5 w-16 items-center justify-center focus:outline-none flex-shrink-0" />
                <button 
                  type="submit"
                  class="w-36 flex-shrink-0 rounded-full flex font-bold bg-accent hover:bg-accent-dark text-white text-center p-2.5 gap-2 items-center justify-center focus:outline-none disabled:bg-gray-400 disabled:hover:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
                  :disabled="disabledAddToCart || isAddingToCartForm">
                  <span>{{ addToCartButtonTextForm }}</span>
                  <LoadingIcon v-if="isAddingToCartForm" stroke="4" size="12" color="#fff" />
                </button>
              </div>
              
              <a
                v-if="isExternalProduct && product.externalUrl"
                :href="product.externalUrl"
                target="_blank"
                class="rounded-lg flex font-bold bg-gray-800 text-white text-center min-w-[150px] p-2.5 gap-4 items-center justify-center focus:outline-none w-full md:w-auto">
                {{ product?.buttonText || 'View product' }}
              </a>
            </form>

            <hr class="my-4 md:my-6" />

            <!-- Wishlist and Share buttons - Mobile optimized -->
            <div class="flex flex-wrap gap-4 mb-8 md:mb-0">
              <WishlistButton :product />
              <CompareButton :product="product" />
              <ShareButton :product />
            </div>
          </div>
        </div>
        
        <!-- Product Tabs - Mobile optimized -->
        <div v-if="product.description || product.reviews" class="my-16 md:my-32">
          <LazyProductTabs :product />
        </div>
        
        <!-- Related Products -->
        <div class="my-16 md:my-32" v-if="storeSettings.showRelatedProducts && relatedProducts.length > 0">
          <div class="mb-4 text-lg md:text-xl font-semibold">{{ $t('messages.shop.youMayLike') }}</div>
          <LazyProductCarousel 
            :products="relatedProducts"
            card-type="alternate"
          />
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* ── Sticky title / bottom bar breakpoints ────────────────────────────────── */
.sticky-title-bar {
  display: none;
}

/* 999px – 1199px : compact design */
@media (min-width: 999px) {
  .sticky-title-bar {
    display: flex;
  }
  .bottom-bar-container {
    position: static !important;
    background: transparent !important;
    padding: 0 !important;
    margin-top: 0 !important;
  }
  .bottom-bar-price {
    display: none !important;
  }
  .mobile-product-title {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
  }
}

/* 1200px+ : restore original spacious design */
@media (min-width: 1200px) {
  .sticky-title-bar {
    padding: 18px 28px !important;
  }
  .sticky-bar-heading {
    font-size: 1.8rem !important;
    line-height: 1.75rem !important;
  }
  .sticky-bar-model {
    font-size: 1rem !important;
  }
  .sticky-bar-savings {
    font-size: 1.2rem !important;
  }
  .sticky-bar-promo {
    font-size: 1rem !important;
  }
  .sticky-bar-main-price {
    font-size: 1.75rem !important;
    line-height: 1 !important;
  }
}
/* ─────────────────────────────────────────────────────────────────────────── */

.product-categories > a:last-child .comma {
  display: none;
}

input[type='number']::-webkit-inner-spin-button {
  opacity: 1;
}

.tabs-inline button {
  @apply border-transparent border-b-2 text-base md:text-lg pb-3 md:pb-4;
  margin-bottom: -1px;
  transition: all 0.2s ease;
}

.tabs-inline button.active {
  @apply border-primary text-primary;
}

.tab-contents-inline {
  min-height: 100px;
}

/* Reduce margin on feature list containers */
.tab-contents-inline .prose :deep(ul),
.tab-contents-inline .prose :deep(ol) {
  margin-bottom: 0.25em;
  margin-top: 0.25em;
}

/* Smooth expand/collapse transition */
.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease-in-out;
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  max-height: 0;
  opacity: 0;
  transform: translateY(-10px);
}

.expand-enter-to,
.expand-leave-from {
  max-height: 1000px;
  opacity: 1;
  transform: translateY(0);
}
</style>



