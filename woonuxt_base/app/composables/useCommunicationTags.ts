export const useCommunicationTags = () => {
  const getCommunicationTags = (metaData: Array<{ key: string; value: string }>) => {
    const tagMap = {
      '_new_arrival': { label: 'New Arrival', class: 'new-arrival' },
      '_limited_stock': { label: 'Limited Stock', class: 'limited-stock' },
      '_best_seller': { label: 'Best Seller', class: 'best-seller' },
      '_trending': { label: 'Trending', class: 'trending' },
      '_no_stock': { label: 'No Stock', class: 'no-stock' }
    };
    
    return metaData
      ?.filter(meta => meta.key in tagMap && meta.value === 'yes')
      .map(meta => tagMap[meta.key as keyof typeof tagMap]) || [];
  };

  return {
    getCommunicationTags
  };
}; 