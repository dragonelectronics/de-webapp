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
      image: '/images/category-pages/under-filters/AIRcon.webp',
      alt: 'Air Conditioner Warranty Information'
    }
  ],
  'tv': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/TV.webp',
      alt: 'TV Warranty Information'
    }
  ],
  'refrigerator-freezer': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/REF.webp',
      alt: 'Refrigerator Warranty Information'
    }
  ],
  'washing-machine-dryer': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/WashingMachines.webp',
      alt: 'Washing Machine Warranty Information'
    }
  ],
  'dishwashers': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/Dishwasher.webp',
      alt: 'Dishwasher Warranty Information'
    }
  ],
  'vacuum-cleaner': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/VacuumCleaner.webp',
      alt: 'Vacuum Cleaner Warranty Information'
    }
  ],
  'audio': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/AUDIO.webp',
      alt: 'Audio Warranty Information'
    }
  ],
  'built-in-appliance': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/BuiltIn.webp',
      alt: 'Built-In Appliance Warranty Information'
    }
  ],
  'kitchen-hood': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/HOOD.webp',
      alt: 'Kitchen Hood Warranty Information'
    }
  ],
  'microwave': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/MicrowaveOvens.webp',
      alt: 'Microwave Oven Warranty Information'
    }
  ],
  'electric-fan': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/FAN.webp',
      alt: 'Fan Warranty Information'
    }
  ],
  'small-kitchen-appliances': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/SmallAppliances.webp',
      alt: 'Small Appliances Warranty Information'
    }
  ],
  'styler-5-2kg-clothing-care-made-in-korea': [
    {
      type: 'warranty',
      position: 'below-sidebar',
      image: '/images/category-pages/under-filters/STYLER.webp',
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

