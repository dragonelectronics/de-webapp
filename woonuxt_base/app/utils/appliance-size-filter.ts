export const APPLIANCE_SIZE_FILTER_KEY = 'size_2';

export const APPLIANCE_SIZE_CATEGORIES = ['hob', 'oven', 'kitchen-hood'] as const;

export const APPLIANCE_SIZE_RANGES = [
  { slug: '50-59', label: '50-59cm', min: 50, max: 59 },
  { slug: '60-69', label: '60-69cm', min: 60, max: 69 },
  { slug: '70-79', label: '70-79cm', min: 70, max: 79 },
  { slug: '80-90', label: '80-90cm', min: 80, max: 90 },
] as const;

type CategoryNode = {
  slug?: string | null;
  parent?: { node?: { slug?: string | null } | null } | null;
};

type SizeTerm = {
  slug?: string | null;
  parent?: { node?: { slug?: string | null } | null } | null;
};

const sizeCategorySet = new Set<string>(APPLIANCE_SIZE_CATEGORIES);

export function parseApplianceSize(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = String(value).match(/\d+(\.\d+)?/);
  if (!match) return null;
  const size = Number(match[0]);
  return Number.isFinite(size) ? size : null;
}

export function isApplianceSizeCategorySlug(slug: string, terms: SizeTerm[] = []): boolean {
  if (sizeCategorySet.has(slug)) return true;
  const parentSlug = terms.find((term) => term.slug === slug)?.parent?.node?.slug;
  return !!parentSlug && sizeCategorySet.has(parentSlug);
}

export function isProductInApplianceSizeScope(product: {
  productCategories?: { nodes?: Array<CategoryNode | null> | null } | null;
}): boolean {
  return (product.productCategories?.nodes || []).some((node) => {
    if (!node?.slug) return false;
    if (sizeCategorySet.has(node.slug)) return true;
    const parentSlug = node.parent?.node?.slug;
    return !!parentSlug && sizeCategorySet.has(parentSlug);
  });
}

export function productMatchesApplianceSizeFilter(
  product: {
    productCategories?: { nodes?: Array<CategoryNode | null> | null } | null;
    metaData?: Array<{ key?: string | null; value?: string | null } | null> | null;
  },
  selectedRangeSlugs: string[],
): boolean {
  if (!selectedRangeSlugs.length) return true;
  if (!isProductInApplianceSizeScope(product)) return true;

  const raw = product.metaData?.find((meta) => meta?.key === APPLIANCE_SIZE_FILTER_KEY)?.value;
  const size = parseApplianceSize(raw);
  if (size == null) return false;

  return selectedRangeSlugs.some((slug) => {
    const range = APPLIANCE_SIZE_RANGES.find((item) => item.slug === slug);
    return !!range && size >= range.min && size <= range.max;
  });
}
