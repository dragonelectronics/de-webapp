export type PromotionPayload = {
  promotion_id: string;
  promotion_name: string;
  creative_name: string;
  creative_slot: string;
  location_id: string;
};

const LOCATION_HOMEPAGE_HERO_V2 = 'homepage_hero_v2';

/**
 * GA4 promotion events — client-only; no-ops on SSR or when gtag is unavailable.
 */
export function usePromotionTracking(defaultLocationId = LOCATION_HOMEPAGE_HERO_V2) {
  const fire = (event: 'view_promotion' | 'select_promotion', payload: PromotionPayload) => {
    if (!import.meta.client) return;

    const { gtag } = useGtag();
    gtag('event', event, {
      promotion_id: payload.promotion_id,
      promotion_name: payload.promotion_name,
      creative_name: payload.creative_name,
      creative_slot: payload.creative_slot,
      location_id: payload.location_id || defaultLocationId,
    });
  };

  const trackPromotionView = (payload: PromotionPayload) => {
    fire('view_promotion', payload);
  };

  const trackPromotionClick = (payload: PromotionPayload) => {
    fire('select_promotion', payload);
  };

  return {
    trackPromotionView,
    trackPromotionClick,
    LOCATION_HOMEPAGE_HERO_V2,
  };
}
