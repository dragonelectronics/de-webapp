/**
 * Composable for Air Conditioner BTU calculations
 * Calculates recommended BTU based on room dimensions and environmental factors
 */

export interface RoomDimensions {
  length: number;
  width: number;
  height: number;
  facingSunset: boolean;
  ironRoof: boolean;
}

export interface BTURecommendation {
  requiredBTU: number;
  cubicMeters: number;
  multiplier: number;
}

export function useACCalculator() {
  /**
   * Calculate required BTU for a room
   * Formula: volume × 241.67 BTU per m³
   * Then apply 10% multipliers for environmental factors
   */
  function calculateBTU(dimensions: RoomDimensions): BTURecommendation {
    const { length, width, height, facingSunset, ironRoof } = dimensions;
    
    // Calculate cubic meters (room volume)
    const cubicMeters = length * width * height;
    
    // Base factor calibrated for ~11600 BTU on 48 m³
    const factor = 241.67; // BTU per m³
    let btu = cubicMeters * factor;
    
    // Apply 10% multipliers
    if (facingSunset) btu *= 1.1;
    if (ironRoof) btu *= 1.1;
    
    // Round to nearest whole number
    const requiredBTU = Math.round(btu);
    
    // Calculate effective multiplier for display
    let multiplier = 1.0;
    if (facingSunset) multiplier *= 1.1;
    if (ironRoof) multiplier *= 1.1;
    
    return {
      requiredBTU,
      cubicMeters,
      multiplier
    };
  }

  /**
   * Extract BTU value from product
   * Checks metaData for _aircon_btu or aircon_btu field only
   */
  function extractProductBTU(product: any): number | null {
    // Try to get from metaData
    if (product.metaData) {
      const btuMeta = product.metaData.find((meta: any) => 
        meta.key === '_aircon_btu' || meta.key === 'aircon_btu'
      );
      
      if (btuMeta?.value) {
        const btuValue = parseInt(btuMeta.value);
        if (!isNaN(btuValue)) {
          return btuValue;
        }
      }
    }

    return null;
  }

  /**
   * Check if a product matches the BTU requirement
   * Allows ±2000 BTU tolerance
   */
  function matchesBTURequirement(productBTU: number, requiredBTU: number, tolerance: number = 2000): boolean {
    return Math.abs(productBTU - requiredBTU) <= tolerance;
  }

  /**
   * Filter products by BTU requirement
   */
  function filterProductsByBTU(products: any[], requiredBTU: number, tolerance: number = 2000): any[] {
    return products.filter(product => {
      const productBTU = extractProductBTU(product);
      return productBTU !== null && matchesBTURequirement(productBTU, requiredBTU, tolerance);
    });
  }

  /**
   * Find the best AC combination for a given BTU requirement
   * Returns single unit if possible, or optimal multi-unit combination
   * Now returns ALL products for each BTU capacity needed
   */
  function findBestACCombination(products: any[], requiredBTU: number): {
    isSingleUnit: boolean;
    totalBTU: number;
    units: Array<{ products: any[]; count: number; btu: number }>;
  } | null {
    // Group ALL products by BTU capacity
    const productsByBTU = new Map<number, any[]>();
    
    products.forEach(product => {
      const btu = extractProductBTU(product);
      if (btu) {
        if (!productsByBTU.has(btu)) {
          productsByBTU.set(btu, []);
        }
        productsByBTU.get(btu)!.push(product);
      }
    });

    const availableBTUs = Array.from(productsByBTU.keys()).sort((a, b) => b - a); // Sort descending

    if (availableBTUs.length === 0) return null;

    // Check if a single unit is sufficient
    for (const btu of availableBTUs) {
      if (requiredBTU <= btu) {
        return {
          isSingleUnit: true,
          totalBTU: btu,
          units: [{
            products: productsByBTU.get(btu)!,
            count: 1,
            btu: btu
          }]
        };
      }
    }

    // Need multiple units - find best combination
    // Try combinations up to 5 units of each type
    let bestCombo: any = null;

    // Get the 3 largest capacities (typically 24K, 18K, 12K)
    const capacities = availableBTUs.slice(0, 3);
    
    for (let i = 0; i <= 5; i++) {
      for (let j = 0; j <= 5; j++) {
        for (let k = 0; k <= 5; k++) {
          const totalBTU = 
            (capacities[0] || 0) * i + 
            (capacities[1] || 0) * j + 
            (capacities[2] || 0) * k;
          
          if (totalBTU >= requiredBTU && totalBTU !== 0) {
            const totalUnits = i + j + k;
            
            if (!bestCombo || 
                totalBTU < bestCombo.totalBTU || 
                (totalBTU === bestCombo.totalBTU && totalUnits < bestCombo.totalUnits)) {
              bestCombo = {
                totalBTU,
                totalUnits,
                counts: [i, j, k]
              };
            }
          }
        }
      }
    }

    if (!bestCombo) return null;

    // Build units array with ALL products for each BTU capacity
    const units = [];
    capacities.forEach((btu, index) => {
      const count = bestCombo.counts[index];
      if (count > 0) {
        units.push({
          products: productsByBTU.get(btu)!,
          count: count,
          btu: btu
        });
      }
    });

    return {
      isSingleUnit: false,
      totalBTU: bestCombo.totalBTU,
      units
    };
  }

  return {
    calculateBTU,
    extractProductBTU,
    matchesBTURequirement,
    filterProductsByBTU,
    findBestACCombination
  };
}

