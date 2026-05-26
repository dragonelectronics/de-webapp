/**
 * Meta Pixel composable — provides typed wrappers around fbq standard events.
 * All methods are client-only; they no-op silently on SSR or when the pixel
 * has not been initialised (missing Pixel ID or script not yet loaded).
 */
export function useMetaPixel() {
  const fire = (event: string, data?: Record<string, unknown>) => {
    if (!import.meta.client) return;
    const fbq = (window as any).fbq;
    if (typeof fbq !== 'function') return;
    fbq('track', event, data);
  };

  const trackViewContent = (product: { id: number | string; name: string; price?: string | number; category?: string }) => {
    fire('ViewContent', {
      content_ids: [String(product.id)],
      content_name: product.name,
      content_type: 'product',
      content_category: product.category ?? '',
      value: product.price ? Number(product.price) : undefined,
      currency: 'MUR',
    });
  };

  const trackAddToCart = (product: { id: number | string; name: string; price?: string | number; quantity?: number }) => {
    fire('AddToCart', {
      content_ids: [String(product.id)],
      content_name: product.name,
      content_type: 'product',
      value: product.price ? Number(product.price) : undefined,
      num_items: product.quantity ?? 1,
      currency: 'MUR',
    });
  };

  const trackInitiateCheckout = (total?: string | number, numItems?: number) => {
    fire('InitiateCheckout', {
      value: total ? Number(total) : undefined,
      num_items: numItems,
      currency: 'MUR',
    });
  };

  const trackPurchase = (orderId: number | string, total: string | number, numItems?: number) => {
    fire('Purchase', {
      content_type: 'product',
      order_id: String(orderId),
      value: Number(total),
      num_items: numItems,
      currency: 'MUR',
    });
  };

  return {
    trackViewContent,
    trackAddToCart,
    trackInitiateCheckout,
    trackPurchase,
  };
}
