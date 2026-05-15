/**
 * Homepage carousels: sort by sale discount % (highest first). Tie-break: `include` list order.
 * Variable products may expose comma-separated RAW prices; uses max(regular) and min(sale) for one % score.
 */

type PriceNode = {
  databaseId?: number;
  onSale?: boolean | null;
  rawRegularPrice?: string | null;
  rawSalePrice?: string | null;
  regularPrice?: string | null;
  salePrice?: string | null;
};

function numericPartsFromRaw(raw: string | null | undefined): number[] {
  if (raw == null || raw === '') return [];
  return raw
    .split(',')
    .map((s) => parseFloat(String(s).trim()))
    .filter((n) => !Number.isNaN(n));
}

function parseFormattedMoney(s?: string | null): number {
  if (!s) return NaN;
  return parseFloat(String(s).replace(/[^0-9.]/g, ''));
}

/** 0–100+ discount %; 0 if not on sale or invalid. */
export function getProductSaleDiscountPercent(node: PriceNode): number {
  const regs = numericPartsFromRaw(node.rawRegularPrice);
  const sales = numericPartsFromRaw(node.rawSalePrice);

  if (regs.length && sales.length) {
    const maxReg = Math.max(...regs);
    const minSale = Math.min(...sales);
    if (maxReg > 0 && maxReg > minSale) return ((maxReg - minSale) / maxReg) * 100;
  }

  const reg = parseFormattedMoney(node.regularPrice);
  const sale = parseFormattedMoney(node.salePrice);
  if (Number.isNaN(reg) || Number.isNaN(sale) || reg <= 0 || reg <= sale) return 0;
  return ((reg - sale) / reg) * 100;
}

export function sortCarouselNodesBySalePercentDesc<T extends PriceNode>(nodes: T[], includeIds: number[]): T[] {
  const rank = new Map(includeIds.map((id, i) => [id, i]));
  return [...nodes].sort((a, b) => {
    const pa = getProductSaleDiscountPercent(a);
    const pb = getProductSaleDiscountPercent(b);
    if (pb !== pa) return pb - pa;
    const ra = rank.get(a.databaseId ?? -1) ?? 999;
    const rb = rank.get(b.databaseId ?? -1) ?? 999;
    return ra - rb;
  });
}
