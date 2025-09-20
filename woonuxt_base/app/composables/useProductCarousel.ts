/**
 * Composable for common ProductCarousel configurations
 */
export function useProductCarousel() {
  
  /**
   * Get latest products configuration
   */
  const getLatestProducts = (limit = 6) => ({
    orderBy: 'DATE' as const,
    order: 'DESC' as const,
    limit,
  });

  /**
   * Get products by category configuration
   */
  const getProductsByCategory = (categorySlugs: string[], limit = 8) => ({
    categorySlugs,
    limit,
    orderBy: 'DATE' as const,
  });

  /**
   * Get products by tags configuration
   */
  const getProductsByTags = (tagSlugs: string[], limit = 6) => ({
    tagSlugs,
    limit,
    orderBy: 'RATING' as const,
  });

  /**
   * Get specific products by IDs configuration
   */
  const getProductsByIds = (productIds: string[], limit?: number) => ({
    productIds,
    limit: limit || productIds.length,
    orderBy: 'DATE' as const,
  });

  /**
   * Get featured products configuration
   */
  const getFeaturedProducts = (limit = 6) => ({
    featured: true,
    limit,
    orderBy: 'RATING' as const,
  });

  /**
   * Get products excluding specific IDs
   */
  const getProductsExcluding = (excludeIds: string[], limit = 10) => ({
    excludeIds,
    limit,
    orderBy: 'DATE' as const,
  });

  /**
   * Get mobile-optimized carousel configuration
   */
  const getMobileOptimized = (categorySlugs?: string[], limit = 5) => ({
    categorySlugs,
    limit,
    slidesPerView: 'auto' as const,
    spaceBetween: 16,
    breakpoints: {
      320: { slidesPerView: 1, spaceBetween: 16 },
      768: { slidesPerView: 2, spaceBetween: 24 },
      1024: { slidesPerView: 3, spaceBetween: 32 }
    }
  });

  /**
   * Get autoplay carousel configuration
   */
  const getAutoplayCarousel = (config: any, autoplayDelay = 3000) => ({
    ...config,
    autoplay: { delay: autoplayDelay },
    loop: true,
  });

  return {
    getLatestProducts,
    getProductsByCategory,
    getProductsByTags,
    getProductsByIds,
    getFeaturedProducts,
    getProductsExcluding,
    getMobileOptimized,
    getAutoplayCarousel,
  };
}
