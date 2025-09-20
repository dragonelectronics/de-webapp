/**
 * Swiper Composable - Manages Swiper instances with proper cleanup
 */
export function useSwiper() {
  /**
   * Generate unique ID for Swiper instance
   */
  const generateSwiperId = () => {
    return `swiper-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
  
  return {
    generateSwiperId,
  }
}
