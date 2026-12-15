export interface CategoryBanner {
  type: 'warranty' | 'promo' | 'info' | 'custom';
  position: 'below-sidebar' | 'above-grid';
  image: string; // Image path (required)
  link?: string; // Optional link if banner is clickable
  alt?: string; // Alt text for image
}

export const categoryBanners: Record<string, CategoryBanner[]> = {
  'menu-aircon': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyAirconditioner.webp',
      alt: 'Air Conditioner Warranty Information'
    }
  ],
  'tv': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyTv.webp',
      alt: 'TV Warranty Information'
    }
  ],
  'refrigerator-freezer': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyRefrigirator.webp',
      alt: 'Refrigerator Warranty Information'
    }
  ],
  'washing-machine-dryer': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyWasher.webp',
      alt: 'Washing Machine Warranty Information'
    }
  ],
  'dishwashers': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyDishwaher.webp',
      alt: 'Dishwasher Warranty Information'
    },
       {
      type: 'warranty',
      position: 'above-grid',
      image: '/images/hero/GP/watercycledw.webp',
      alt: 'Dishwasher Save Water'
    }
  ],
  'vacuum-cleaner': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyVaccumeCleaner.webp',
      alt: 'Vacuum Cleaner Warranty Information'
    }
  ],
  'audio': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyAudio.webp',
      alt: 'Audio Warranty Information'
    }
  ],
  'built-in-appliance': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyBuilt-InAppliance.webp',
      alt: 'Built-In Appliance Warranty Information'
    }
  ],
  'kitchen-hood': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyKitchenHood.webp',
      alt: 'Kitchen Hood Warranty Information'
    }
  ],
  'microwave': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyNeoChef.webp',
      alt: 'Microwave Oven Warranty Information'
    }
  ],
  'electric-fan': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyFan.webp',
      alt: 'Fan Warranty Information'
    }
  ],
  'small-appliance': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantySmallAppliance.webp',
      alt: 'Small Appliances Warranty Information'
    }
  ],
  'steam-clothing-care': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyStyler.webp',
      alt: 'Styler Clothing Care Warranty Information'
    }
  ],
   'dehumidifier': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyDehumidifier.webp',
      alt: 'Dehumidifier Warranty Information'
    }
  ],
  'cooker': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/warrantyCooker.webp',
      alt: 'Cooker Warranty Information'
    }
  ],
  // Add more categories as needed
  // Example for future promo banner above grid:
  // 'menu-aircon': [
  //   {
  //     type: 'promo',
  //     position: 'above-grid',
  //     image: '/images/promos/aircon-sale.jpg',
  //     link: '/promo/aircon',
  //     alt: 'Special Aircon Promo'
  //   }
  // ]
};

