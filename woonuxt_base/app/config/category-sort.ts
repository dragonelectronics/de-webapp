/**
 * Category pages where the "Category A–Z" sort option is shown.
 * Products are sorted by their subcategory name (e.g. Hob, Oven…) within the page's category.
 * To enable/disable on other categories, edit this list only.
 */
export const CATEGORY_SORT_ROOT_SLUGS = [
  'menu-aircon',           // Air Conditioner
  'built-in-appliance',    // Built-In Appliance
  'refrigerator-freezer',  // Refrigerator & Freezer
  'washing-machine-dryer', // Washer & Dryer
  'audio',                 // Audio
  'kitchen-hood',                 // kitchen hood
] as const;

export function isCategorySortEnabled(slug?: string | null): boolean {
  if (!slug) return false;
  return (CATEGORY_SORT_ROOT_SLUGS as readonly string[]).includes(slug);
}
