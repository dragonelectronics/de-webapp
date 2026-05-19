export type ProductPathInput = {
  slug?: string
  productCategories?: {
    nodes?: Array<{
      slug?: string
      parent?: {
        node?: {
          slug?: string
        }
      }
    }>
  }
}

/**
 * Builds the storefront path for a product (matches pages:extend routes).
 */
export function buildProductPath(product: ProductPathInput): string | null {
  if (!product.slug) return null

  const primaryCategory = product.productCategories?.nodes?.[0]
  if (!primaryCategory?.slug) return `/uncategorized/${product.slug}`

  const parentSlug = primaryCategory.parent?.node?.slug
  if (parentSlug) return `/${parentSlug}/${primaryCategory.slug}/${product.slug}`

  return `/${primaryCategory.slug}/${product.slug}`
}
