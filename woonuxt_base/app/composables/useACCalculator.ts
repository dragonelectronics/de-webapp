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
  const METRES_TO_FEET = 3.28084;

  /**
   * Convert metres to feet, limited to 2 decimal places
   */
  function metresToFeet(m: number): number {
    return parseFloat((m * METRES_TO_FEET).toFixed(2));
  }

  /**
   * Calculate required BTU for a room
   * Formula: L(ft) × W(ft) × H(ft) × 7
   * If room facing sunset: add 12%
   * If iron roof: add 12%
   */
  function calculateBTU(dimensions: RoomDimensions): BTURecommendation {
    const { length, width, height, facingSunset, ironRoof } = dimensions;

    const lengthFt = metresToFeet(length);
    const widthFt = metresToFeet(width);
    const heightFt = metresToFeet(height);

    let btu = lengthFt * widthFt * heightFt * 7;

    if (facingSunset) btu *= 1.12;
    if (ironRoof) btu *= 1.12;

    const requiredBTU = Math.round(btu);

    const cubicMeters = length * width * height;
    let multiplier = 1.0;
    if (facingSunset) multiplier *= 1.12;
    if (ironRoof) multiplier *= 1.12;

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

    // Check if a single unit is sufficient - find the smallest BTU that meets requirement
    const suitableBTUs = availableBTUs.filter(btu => btu >= requiredBTU);
    if (suitableBTUs.length > 0) {
      // Get the smallest suitable BTU (most efficient match)
      const bestBTU = Math.min(...suitableBTUs);
      return {
        isSingleUnit: true,
        totalBTU: bestBTU,
        units: [{
          products: productsByBTU.get(bestBTU)!,
          count: 1,
          btu: bestBTU
        }]
      };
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

