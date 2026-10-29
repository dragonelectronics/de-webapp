export const MAX_COMPARE_PRODUCTS = 2;

/** Root category slugs that support product compare */
export const COMPARE_ENABLED_ROOT_SLUGS = [
  'menu-aircon',
  'tv',
  'refrigerator-freezer',
  'washing-machine-dryer',
  'built-in-appliance',
  'dishwashers',
  'audio',
  'kitchen-hood',
  'vacuum-cleaner',
  'electric-fan',
  'microwave',
  'small-appliance',
] as const;

/** Roots where products must share the same subcategory (type) to compare */
export const COMPARE_STRICT_TYPE_ROOT_SLUGS = [
  'built-in-appliance',
  'small-appliance',
  'small-appliances',
] as const;

export type CompareEnabledRootSlug = (typeof COMPARE_ENABLED_ROOT_SLUGS)[number];

/** Alternate slugs that resolve to an enabled root */
export const COMPARE_ROOT_ALIASES: Record<string, CompareEnabledRootSlug> = {
  'air-conditioner': 'menu-aircon',
  refrigerator: 'refrigerator-freezer',
  'washing-machine': 'washing-machine-dryer',
  television: 'tv',
  'small-appliances': 'small-appliance',
};

export type CompareRowSource = 'name' | 'type' | 'features' | 'sku' | 'price' | 'meta' | 'term' | 'attribute';

export type CompareRowDef = {
  key: string;
  label: string;
  source?: CompareRowSource;
  metaKeys?: string[];
  termTaxonomy?: string;
  attributeSlug?: string;
};

const COMMON_ROWS: CompareRowDef[] = [
  { key: 'name', label: 'Name', source: 'name' },
  { key: 'type', label: 'Type', source: 'type' },
  { key: 'features', label: 'Features', source: 'features' },
  { key: 'brand', label: 'Brand', source: 'term', termTaxonomy: 'product_brand' },
  { key: 'sku', label: 'Model', source: 'sku' },
  { key: 'price', label: 'Price', source: 'price' },
  { key: 'dimension', label: 'Dimensions', source: 'meta', metaKeys: ['dimension'] },
  { key: 'weight', label: 'Weight', source: 'meta', metaKeys: ['weight'] },
  { key: 'warranty', label: 'Warranty', source: 'meta', metaKeys: ['warranty'] },
];

export const COMPARE_CATEGORY_ROWS: Record<CompareEnabledRootSlug, CompareRowDef[]> = {
  'menu-aircon': [
    ...COMMON_ROWS.slice(0, 6),
    { key: 'btu', label: 'BTU Capacity', source: 'meta', metaKeys: ['BTUfull'] },
    { key: 'piping', label: 'Piping Length & Elevation', source: 'meta', metaKeys: ['piping_length_elevation_limits', '_piping_length_elevation_limits'] },
    ...COMMON_ROWS.slice(6),
  ],
  tv: [
    ...COMMON_ROWS.slice(0, 6),
    { key: 'screen_size', label: 'Screen Size', source: 'attribute', attributeSlug: 'pa_size' },
    ...COMMON_ROWS.slice(6),
  ],
  'refrigerator-freezer': [
    ...COMMON_ROWS.slice(0, 6),
    { key: 'ref_specs', label: 'Net Capacity', source: 'meta', metaKeys: ['ref_specs', '_ref_specs'] },
    ...COMMON_ROWS.slice(6),
  ],
  'washing-machine-dryer': [...COMMON_ROWS],
  'built-in-appliance': [...COMMON_ROWS],
  dishwashers: [...COMMON_ROWS],
  audio: [...COMMON_ROWS],
  microwave: [...COMMON_ROWS],
  'small-appliance': [...COMMON_ROWS],
  'kitchen-hood': [
    ...COMMON_ROWS.slice(0, 6),
    { key: 'airflow', label: 'Operating Level', source: 'meta', metaKeys: ['airflow_level', '_airflow_level'] },
    ...COMMON_ROWS.slice(6),
  ],
  'vacuum-cleaner': [...COMMON_ROWS],
  'electric-fan': [...COMMON_ROWS],
};

export function getCompareRowsForRoot(rootSlug: string): CompareRowDef[] {
  const normalized = normalizeCompareRootSlug(rootSlug);
  if (!normalized) return COMMON_ROWS;
  return COMPARE_CATEGORY_ROWS[normalized] ?? COMMON_ROWS;
}

export function normalizeCompareRootSlug(slug: string): CompareEnabledRootSlug | null {
  if ((COMPARE_ENABLED_ROOT_SLUGS as readonly string[]).includes(slug)) {
    return slug as CompareEnabledRootSlug;
  }
  const alias = COMPARE_ROOT_ALIASES[slug];
  return alias ?? null;
}

export function isCompareEnabledRoot(slug: string): boolean {
  return normalizeCompareRootSlug(slug) !== null;
}

export function requiresStrictCompareType(rootSlug: string): boolean {
  const normalized = normalizeCompareRootSlug(rootSlug) ?? rootSlug;
  return (COMPARE_STRICT_TYPE_ROOT_SLUGS as readonly string[]).includes(normalized);
}

/** Labels for compare-enabled root categories (browse links on /compare & error) — alphabetical to match Shop menu */
export const COMPARE_CATEGORY_LINKS: ReadonlyArray<{ slug: CompareEnabledRootSlug; label: string }> = [
  { slug: 'menu-aircon', label: 'Air Conditioner' },
  { slug: 'audio', label: 'Audio' },
  { slug: 'built-in-appliance', label: 'Built-In Appliance' },
  { slug: 'dishwashers', label: 'Dishwasher' },
  { slug: 'electric-fan', label: 'Fan' },
  { slug: 'kitchen-hood', label: 'Kitchen Hood' },
  { slug: 'microwave', label: 'Microwave Oven' },
  { slug: 'refrigerator-freezer', label: 'Refrigerator & Freezer' },
  { slug: 'small-appliance', label: 'Small Domestic Appliance' },
  { slug: 'tv', label: 'TV' },
  { slug: 'vacuum-cleaner', label: 'Vacuum Cleaner' },
  { slug: 'washing-machine-dryer', label: 'Washer & Dryer' },
];
