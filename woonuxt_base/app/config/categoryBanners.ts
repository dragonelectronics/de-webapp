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
      image: '/images/category-pages/under-filters/AC.webp',
      alt: 'Air Conditioner Warranty Information'
    }
  ],
  'tv': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/TV2.webp',
      alt: 'TV Warranty Information'
    }
  ],
  'refrigerator-freezer': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/REF2.webp',
      alt: 'Refrigerator Warranty Information'
    }
  ],
  'washing-machine-dryer': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/washermachine.webp',
      alt: 'Washing Machine Warranty Information'
    }
  ],
  'dishwashers': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/DW.webp',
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
      image: '/images/category-pages/under-filters/VCC.webp',
      alt: 'Vacuum Cleaner Warranty Information'
    }
  ],
  'audio': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/AV.webp',
      alt: 'Audio Warranty Information'
    }
  ],
  'built-in-appliance': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/BIA.webp',
      alt: 'Built-In Appliance Warranty Information'
    }
  ],
  'kitchen-hood': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/KH.webp',
      alt: 'Kitchen Hood Warranty Information'
    }
  ],
  'microwave': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/MWOMAGNETRON.webp',
      alt: 'Microwave Oven Warranty Information'
    }
  ],
  'electric-fan': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/FAN2.webp',
      alt: 'Fan Warranty Information'
    }
  ],
  'small-appliance': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/SDA.webp',
      alt: 'Small Appliances Warranty Information'
    }
  ],
  'steam-clothing-care': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/Styler2.webp',
      alt: 'Styler Clothing Care Warranty Information'
    }
  ],
   'dehumidifier': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/Dehumidifier2.webp',
      alt: 'Styler Clothing Care Warranty Information'
    }
  ],
  'cooker': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/COOKER.webp',
      alt: 'Styler Clothing Care Warranty Information'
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

