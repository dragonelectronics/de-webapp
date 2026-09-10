/**
 * Composable for Air Conditioner BTU calculations
 * Engineer formula: L(m) × W(m) × H(m) × elevationCoeff × heatLoadFactor
 * Plus optional +12% for sunset / iron roof
 */

export interface RoomDimensions {
  length: number;
  width: number;
  height: number;
  facingSunset: boolean;
  ironRoof: boolean;
  elevationMeters: number | null;
}

export interface BTURecommendation {
  requiredBTU: number;
  cubicMeters: number;
  multiplier: number;
  coeff: number;
  region: string;
  elevationMeters: number;
}

/** Derived from engineer sheet: 76770 / (10 × 10 × 2.8 × 0.225) */
export const HEAT_LOAD_FACTOR = 76770 / (10 * 10 * 2.8 * 0.225);

/**
 * Elevation band → engineer coefficient
 * >400 → 0.22 (Vacoas), 200–400 → 0.225 (R.Hill), <200 → 0.23 (P.L + Coastal)
 */
export function getElevationCoeff(elevationMeters: number): number {
  if (elevationMeters > 400) return 0.22;
  if (elevationMeters >= 200) return 0.225;
  return 0.23;
}

export function getElevationRegion(elevationMeters: number): string {
  if (elevationMeters > 400) return 'Vacoas';
  if (elevationMeters >= 200) return 'R.Hill';
  return 'P.L + Coastal';
}

export function useACCalculator() {
  /**
   * Calculate required BTU for a room
   * Formula: L(m) × W(m) × H(m) × coeff × HEAT_LOAD_FACTOR
   * If room facing sunset: × 1.12
   * If iron roof: × 1.12
   */
  function calculateBTU(dimensions: RoomDimensions): BTURecommendation {
    const { length, width, height, facingSunset, ironRoof, elevationMeters } = dimensions;

    if (elevationMeters === null || Number.isNaN(elevationMeters)) {
      throw new Error('Room elevation is required to calculate BTU');
    }

    const coeff = getElevationCoeff(elevationMeters);
    const region = getElevationRegion(elevationMeters);
    const cubicMeters = length * width * height;
    const baseBtu = cubicMeters * coeff * HEAT_LOAD_FACTOR;

    let btu = baseBtu;
    if (facingSunset) btu *= 1.12;
    if (ironRoof) btu *= 1.12;

    const requiredBTU = Math.round(btu);

    let multiplier = 1.0;
    if (facingSunset) multiplier *= 1.12;
    if (ironRoof) multiplier *= 1.12;

    console.log('[AC Calculator] calculation', {
      length,
      width,
      height,
      cubicMeters,
      elevationMeters,
      region,
      coeff,
      heatLoadFactor: HEAT_LOAD_FACTOR,
      baseBtu,
      facingSunset,
      ironRoof,
      multiplier,
      btuBeforeRound: btu,
      requiredBTU
    });

    return {
      requiredBTU,
      cubicMeters,
      multiplier,
      coeff,
      region,
      elevationMeters
    };
  }

  /**
   * Extract BTU value from product
   * Checks metaData for _aircon_btu or aircon_btu field only
   */
  function extractProductBTU(product: any): number | null {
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

    const availableBTUs = Array.from(productsByBTU.keys()).sort((a, b) => b - a);

    if (availableBTUs.length === 0) return null;

    const suitableBTUs = availableBTUs.filter(btu => btu >= requiredBTU);
    if (suitableBTUs.length > 0) {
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

    let bestCombo: any = null;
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
    findBestACCombination,
    getElevationCoeff,
    getElevationRegion
  };
}
