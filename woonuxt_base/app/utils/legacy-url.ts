/**
 * Legacy shortcode URLs from the old site (e.g. /S12EQ, /GLB452PFBK).
 * Known mappings are handled by legacy-redirects.ts (301) before the app runs.
 * This helper only flags slug patterns that likely represent a discontinued model.
 */
export function isLikelyLegacySkuSlug(slug: string): boolean {
  if (!slug || slug.length < 2) return false;
  // Storefront categories use kebab-case; legacy shortcodes do not.
  if (slug.includes('-')) return false;
  // Model numbers typically mix letters and digits (e.g. S12EQ, GLB452PFBK).
  if (/^[A-Za-z0-9.]+$/.test(slug) && /\d/.test(slug)) return true;
  // All-caps alphanumeric codes (e.g. GENIUS, VENEZIA) from legacy redirects CSV.
  return /^[A-Z0-9]{3,}$/.test(slug);
}

/** Old domain.mu/model/:sku URLs — second segment is the model code. */
export function isLegacyModelProductPath(route: { params: Record<string, unknown> }): boolean {
  return route.params.categorySlug === 'model';
}
