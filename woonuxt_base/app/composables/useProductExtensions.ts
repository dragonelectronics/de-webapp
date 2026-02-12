/**
 * @name useProductExtensions
 * @description A composable that handles product accessories and installation fees via REST API
 */

interface ProductAccessory {
  id: number;
  name: string;
  description?: string;
  price: number;
}

interface InstallationFee {
  base_fee: number;
  additional_cost: number;
  description?: string;
  max_installation_distance?: number;
}

interface FlatInstallationFee {
  name: string;
  price: number;
  description?: string;
}

interface DeliveryOption {
  floor: string;
  price: number;
}

interface DeliveryOptions {
  firstFloor?: DeliveryOption;
  secondFloor?: DeliveryOption;
}

interface ProductExtensions {
  product_accessories?: ProductAccessory[];
  installation_fee?: InstallationFee;
  flat_installation_fee?: FlatInstallationFee;
  delivery_options?: DeliveryOptions;
}

export function useProductExtensions() {
  const runtimeConfig = useRuntimeConfig();
  
  // Get the backend URL from runtime config or default to localhost
  const backendUrl = runtimeConfig.public?.WORDPRESS_URL || 'http://localhost:8080';

  /**
   * Extract product extensions from GraphQL metaData
   * @param product - The product object from GraphQL
   * @returns ProductExtensions data
   */
  function extractProductExtensions(product: any): ProductExtensions | null {
    if (!product?.metaData) {
      return null;
    }

    let productAccessories: ProductAccessory[] = [];
    let installationFee: InstallationFee | undefined = undefined;
    let flatInstallationFee: FlatInstallationFee | undefined = undefined;
    let deliveryOptions: DeliveryOptions | undefined = undefined;

    // Extract data from metaData
    let baseFee = null;
    let additionalCost = null;
    let maxDistance = null;
    let firstFloorFee = null;
    let secondFloorFee = null;

    product.metaData.forEach((meta: any) => {
      if ((meta.key === 'product_accessories' || meta.key === '_product_accessories') && meta.value) {
        try {
          // Parse JSON string or use direct value
          const accessoriesData = typeof meta.value === 'string' ? JSON.parse(meta.value) : meta.value;
          if (Array.isArray(accessoriesData)) {
            // Add id field to each accessory if it doesn't exist
            productAccessories = accessoriesData.map((accessory: any, index: number) => ({
              ...accessory,
              id: accessory.id || index + 1 // Use existing id or generate one
            }));
          }
        } catch (error) {
          console.error('Failed to parse product_accessories:', error);
        }
      }

      // Handle installation fee fields separately (with or without underscore prefix)
      if ((meta.key === '_base_installation_fee' || meta.key === 'base_installation_fee') && meta.value) {
        baseFee = parseFloat(meta.value) || 0;
      }

      if ((meta.key === '_additional_cost_per_meter' || meta.key === 'additional_cost_per_meter') && meta.value) {
        additionalCost = parseFloat(meta.value) || 0;
      }

      if ((meta.key === '_max_installation_distance' || meta.key === 'max_installation_distance') && meta.value) {
        maxDistance = parseFloat(meta.value) || null;
      }

      // Also check for combined installation_fee object
      if (meta.key === 'installation_fee' && meta.value) {
        try {
          // Parse JSON string or use direct value
          const feeData = typeof meta.value === 'string' ? JSON.parse(meta.value) : meta.value;
          if (feeData && typeof feeData === 'object') {
            installationFee = feeData;
          }
        } catch (error) {
          console.error('Failed to parse installation_fee:', error);
        }
      }

      // Handle flat installation fee (for TV, Kitchen Hood, etc.)
      // Check for category-specific installation fees
      if (meta.key === '_tv_installation_fee' && meta.value) {
        const fee = parseFloat(meta.value) || 0;
        if (fee > 0) {
          flatInstallationFee = {
            name: 'TV Installation',
            price: fee,
            description: 'Professional TV installation service'
          };
        }
      }

      if (meta.key === '_kitchen_hood_installation_fee' && meta.value) {
        const fee = parseFloat(meta.value) || 0;
        if (fee > 0) {
          flatInstallationFee = {
            name: 'Kitchen Hood Installation',
            price: fee,
            description: 'Professional kitchen hood installation service'
          };
        }
      }

      if (meta.key === '_refrigerator_installation_fee' && meta.value) {
        const fee = parseFloat(meta.value) || 0;
        if (fee > 0) {
          flatInstallationFee = {
            name: 'Refrigerator Installation',
            price: fee,
            description: 'Professional refrigerator installation service'
          };
        }
      }

      if (meta.key === '_washing_machine_installation_fee' && meta.value) {
        const fee = parseFloat(meta.value) || 0;
        if (fee > 0) {
          flatInstallationFee = {
            name: 'Washing Machine Installation',
            price: fee,
            description: 'Professional washing machine installation service'
          };
        }
      }

      // Also check for generic flat_installation_fee (fallback)
      if ((meta.key === '_flat_installation_fee' || meta.key === 'flat_installation_fee') && meta.value) {
        try {
          const feeData = typeof meta.value === 'string' ? JSON.parse(meta.value) : meta.value;
          if (feeData && typeof feeData === 'object') {
            flatInstallationFee = feeData;
          }
        } catch (error) {
          console.error('Failed to parse flat_installation_fee:', error);
        }
      }

      // Handle delivery fees
      if (meta.key === '_delivery_fee_1st_floor' && meta.value) {
        firstFloorFee = parseFloat(meta.value) || 0;
      }

      if (meta.key === '_delivery_fee_2nd_floor' && meta.value) {
        secondFloorFee = parseFloat(meta.value) || 0;
      }
    });

    // If we have separate base fee and additional cost, combine them
    if (baseFee !== null && additionalCost !== null) {
      installationFee = {
        base_fee: baseFee,
        additional_cost: additionalCost,
        ...(maxDistance !== null && { max_installation_distance: maxDistance })
      };
    }

    // Build delivery options if we have floor fees
    if (firstFloorFee !== null || secondFloorFee !== null) {
      deliveryOptions = {};
      if (firstFloorFee !== null) {
        deliveryOptions.firstFloor = { floor: '1st Floor', price: firstFloorFee };
      }
      if (secondFloorFee !== null) {
        deliveryOptions.secondFloor = { floor: '2nd Floor', price: secondFloorFee };
      }
    }

    return {
      product_accessories: productAccessories,
      installation_fee: installationFee,
      flat_installation_fee: flatInstallationFee,
      delivery_options: deliveryOptions,
    };
  }

  /**
   * Check if a product belongs to the air conditioner category
   * @param product - The product object with categories
   * @returns boolean indicating if it's an air conditioner
   */
  function isAirConditioner(product: any): boolean {
    if (!product?.productCategories?.nodes) return false;
    
    return product.productCategories.nodes.some((category: any) => 
      category.slug === 'menu-aircon' || category.slug === 'air-conditioner'
    );
  }

  /**
   * Check if a product requires flat-fee installation and delivery options
   * Categories: TV, Kitchen Hood, Refrigerator, Washing Machine
   * @param product - The product object with categories
   * @returns boolean indicating if it requires delivery options
   */
  function requiresDeliveryOptions(product: any): boolean {
    if (!product?.productCategories?.nodes) return false;
    
    const deliveryCategories = [
      'tv',
      'television',
      'kitchen-hood',
      'refrigerator-freezer',
      'refrigerator',
      'freezer',
      'washing-machine-dryer',
      'washing-machine',
      'dryer'
    ];
    
    return product.productCategories.nodes.some((category: any) => 
      deliveryCategories.includes(category.slug)
    );
  }

  /**
   * Get the primary category slug for a product
   * Used for conditional logic in components
   * @param product - The product object with categories
   * @returns string category slug or empty string
   */
  function getProductCategorySlug(product: any): string {
    if (!product?.productCategories?.nodes || product.productCategories.nodes.length === 0) {
      return '';
    }
    
    // Priority order for category detection
    const categoryPriority = [
      'tv',
      'television',
      'kitchen-hood',
      'refrigerator-freezer',
      'refrigerator',
      'washing-machine-dryer',
      'washing-machine',
      'menu-aircon',
      'air-conditioner'
    ];
    
    // Find first matching priority category
    for (const prioritySlug of categoryPriority) {
      const found = product.productCategories.nodes.find((cat: any) => 
        cat.slug === prioritySlug
      );
      if (found) return found.slug;
    }
    
    // If no priority match, return first category
    return product.productCategories.nodes[0].slug;
  }

  /**
   * Calculate installation fee based on cable length
   * @param installationFee - The installation fee configuration
   * @param meters - Cable length in meters
   * @returns Calculated total installation fee
   */
  function calculateInstallationFee(installationFee: InstallationFee, meters: number): number {
    if (!installationFee || meters <= 0) return 0;
    
    const additionalMeters = Math.max(0, meters - 3);
    return installationFee.base_fee + (additionalMeters * installationFee.additional_cost);
  }

  // Note: addAccessoriesToCart is deprecated - use addToCartWithAccessories from useCart instead

  /**
   * Add installation fee to cart as a custom item
   * @param installationFee - The calculated installation fee
   * @param meters - Cable length
   * @param productId - The main product ID
   */
  async function addInstallationFeeToCart(installationFee: number, meters: number, productId: number): Promise<void> {
    // Note: This would require a custom cart item implementation
    // For now, we'll store it in the session or add it as a fee
    // This might need backend support to add custom fees to WooCommerce cart
    
    try {
      // This is a placeholder - the actual implementation would depend on your backend setup
      // You might need to create a virtual product for installation fees
      // or use WooCommerce hooks to add custom fees
      
      console.log(`Adding installation fee: $${installationFee} for ${meters} meters to product ${productId}`);
      
      // Store installation details in session for checkout processing
      const installationData = {
        fee: installationFee,
        meters: meters,
        productId: productId,
        timestamp: Date.now()
      };
      
      if (process.client) {
        sessionStorage.setItem('installation_fee', JSON.stringify(installationData));
      }
      
    } catch (error) {
      console.error('Failed to add installation fee to cart:', error);
    }
  }

  /**
   * Get stored installation fee from session
   */
  function getStoredInstallationFee(): any {
    if (!process.client) return null;
    
    try {
      const stored = sessionStorage.getItem('installation_fee');
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Failed to get stored installation fee:', error);
      return null;
    }
  }

  /**
   * Clear stored installation fee
   */
  function clearStoredInstallationFee(): void {
    if (process.client) {
      sessionStorage.removeItem('installation_fee');
    }
  }

  return {
    extractProductExtensions,
    isAirConditioner,
    requiresDeliveryOptions,
    getProductCategorySlug,
    calculateInstallationFee,
    addInstallationFeeToCart,
    getStoredInstallationFee,
    clearStoredInstallationFee,
  };
}
