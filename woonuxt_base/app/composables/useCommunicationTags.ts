export const useCommunicationTags = () => {
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const getCommunicationTags = (metaData: Array<{ key: string; value: string }>) => {
    if (!metaData || !Array.isArray(metaData)) return [];

    const tagMap = {
      '_new_arrival': { label: 'New Arrival', class: 'new-arrival' },
      '_limited_stock': { label: 'Limited Stock', class: 'limited-stock' },
      '_best_seller': { label: 'Best Seller', class: 'best-seller' },
      '_trending': { label: 'Trending', class: 'trending' },
      '_no_stock': { label: 'No Stock', class: 'no-stock' },
      '_sold': { label: 'SOLD OUT', class: 'sold' },
      '_shop_pickup': { label: 'Shop Pickup', class: 'shop-pickup' },
      '_last_on_display': { label: 'Last on Display', class: 'last-on-display' },
      '_coming_soon': { label: 'Coming Soon', class: 'coming-soon' }
    };

    const tags = metaData
      .filter(meta => meta && meta.key in tagMap && meta.value === 'yes')
      .map(meta => tagMap[meta.key as keyof typeof tagMap]);

    // Handle noStockUntil tag with date
    const noStockUntil = metaData.find(meta => meta && meta.key === '_no_stock_until');
    const noStockUntilDate = metaData.find(meta => meta && meta.key === '_no_stock_until_date');

    if (noStockUntil?.value === 'yes' && noStockUntilDate?.value) {
      tags.push({
        label: `Arrival on or about ${formatDate(noStockUntilDate.value)}`,
        class: 'no-stock-until'
      });
    }

    return tags;
  };

  return {
    getCommunicationTags
  };
}; 