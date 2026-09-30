export const APPLIANCE_SIZE_FILTER_KEY = 'size_2';

export const APPLIANCE_SIZE_CATEGORIES = ['hob', 'oven', 'kitchen-hood'] as const;

export const APPLIANCE_SIZE_RANGES = [
  { slug: '50-59', label: '50-59cm', min: 50, max: 59 },
  { slug: '60-69', label: '60-69cm', min: 60, max: 69 },
  { slug: '70-79', label: '70-79cm', min: 70, max: 79 },
  { slug: '80-90', label: '80-90cm', min: 80, max: 90 },
] as const;

export const OVEN_WIDTH_OPTIONS = [
  { slug: '60', label: '60cm', min: 60, max: 60 },
  { slug: '90', label: '90cm', min: 90, max: 90 },
] as const;

export type WidthKind = 'oven' | 'range';

export type WidthOption = { slug: string; label: string; min: number; max: number };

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
  return categoryWidthKind(slug, terms) !== null;
}

export function categoryWidthKind(slug: string, terms: SizeTerm[] = []): WidthKind | null {
  const resolved = sizeCategorySet.has(slug)
    ? slug
    : terms.find((term) => term.slug === slug)?.parent?.node?.slug;
  if (resolved === 'oven') return 'oven';
  if (resolved === 'hob' || resolved === 'kitchen-hood') return 'range';
  return null;
}

export function productWidthKind(product: {
  productCategories?: { nodes?: Array<CategoryNode | null> | null } | null;
}): WidthKind | null {
  const nodes = product.productCategories?.nodes || [];
  for (const node of nodes) {
    if (node?.slug === 'oven' || node?.parent?.node?.slug === 'oven') return 'oven';
  }
  for (const node of nodes) {
    if (!node?.slug) continue;
    if (node.slug === 'hob' || node.slug === 'kitchen-hood') return 'range';
    const parentSlug = node.parent?.node?.slug;
    if (parentSlug === 'hob' || parentSlug === 'kitchen-hood') return 'range';
  }
  return null;
}

export function widthOptionsForKind(kind: WidthKind): readonly WidthOption[] {
  return kind === 'oven' ? OVEN_WIDTH_OPTIONS : APPLIANCE_SIZE_RANGES;
}

function widthOptionBySlug(slug: string): WidthOption | undefined {
  return [...OVEN_WIDTH_OPTIONS, ...APPLIANCE_SIZE_RANGES].find((option) => option.slug === slug);
}

export function productMatchesApplianceSizeFilter(
  product: {
    productCategories?: { nodes?: Array<CategoryNode | null> | null } | null;
    metaData?: Array<{ key?: string | null; value?: string | null } | null> | null;
  },
  selectedRangeSlugs: string[],
): boolean {
  if (!selectedRangeSlugs.length) return true;

  const kind = productWidthKind(product);
  if (!kind) return true;

  const ovenSlugs = new Set<string>(OVEN_WIDTH_OPTIONS.map((option) => option.slug));
  const applicable = selectedRangeSlugs.filter((slug) => (kind === 'oven' ? ovenSlugs.has(slug) : !ovenSlugs.has(slug)));
  if (!applicable.length) return true;

  const raw = product.metaData?.find((meta) => meta?.key === APPLIANCE_SIZE_FILTER_KEY)?.value;
  const size = parseApplianceSize(raw);
  if (size == null) return false;

  return applicable.some((slug) => {
    const option = widthOptionBySlug(slug);
    return !!option && size >= option.min && size <= option.max;
  });
}
