export type ProductCategoryNode = {
  slug?: string
  parent?: {
    node?: {
      slug?: string
    }
  }
}

export type ProductPathInput = {
  slug?: string
  productCategories?: {
    nodes?: Array<ProductCategoryNode>
  }
}

/**
 * Resolves the top-level (root) category slug for a given category node.
 * If the category has a parent, use the parent slug. Otherwise it IS the root.
 */
function getRootCategorySlug(cat: ProductCategoryNode): string | undefined {
  return cat.parent?.node?.slug || cat.slug
}

/**
 * Deterministically picks the root category for flat URL generation.
 * Resolves each category to its top-level parent, then picks alphabetically first.
 */
export function pickRootCategory(nodes: ProductCategoryNode[]): string | undefined {
  if (!nodes.length) return undefined

  const roots = nodes
    .map(getRootCategorySlug)
    .filter((slug): slug is string => Boolean(slug))

  if (!roots.length) return undefined

  roots.sort((a, b) => a.localeCompare(b))
  return roots[0]
}

/**
 * Builds the storefront path for a product.
 * Always flat: /:category/:product-slug (2 segments).
 * Subcategories are resolved to their top-level parent.
 */
export function buildProductPath(product: ProductPathInput): string | null {
  if (!product.slug) return null

  const categories = product.productCategories?.nodes
  if (!categories?.length) return `/uncategorized/${product.slug}`

  const rootSlug = pickRootCategory(categories)
  if (!rootSlug) return `/uncategorized/${product.slug}`

  return `/${rootSlug}/${product.slug}`
}
