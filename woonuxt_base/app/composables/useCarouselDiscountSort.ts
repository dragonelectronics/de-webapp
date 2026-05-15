/**
 * Homepage carousels: sort by savings (Rs), highest first. Tie-break: `include` list order.
 * Variable products may expose comma-separated RAW prices; uses max(regular) − min(sale) as one score.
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

function discountFromFormatted(regular?: string | null, sale?: string | null): number {
  if (!regular || !sale) return 0;
  const reg = parseFloat(String(regular).replace(/[^0-9.]/g, ''));
  const sl = parseFloat(String(sale).replace(/[^0-9.]/g, ''));
  if (Number.isNaN(reg) || Number.isNaN(sl) || reg <= sl) return 0;
  return reg - sl;
}

export function getProductDiscountAmountRupee(node: PriceNode): number {
  const regs = numericPartsFromRaw(node.rawRegularPrice);
  const sales = numericPartsFromRaw(node.rawSalePrice);

  if (regs.length && sales.length) {
    const maxReg = Math.max(...regs);
    const minSale = Math.min(...sales);
    if (maxReg > minSale) return maxReg - minSale;
  }

  return discountFromFormatted(node.regularPrice, node.salePrice);
}

export function sortCarouselNodesByDiscountDesc<T extends PriceNode>(nodes: T[], includeIds: number[]): T[] {
  const rank = new Map(includeIds.map((id, i) => [id, i]));
  return [...nodes].sort((a, b) => {
    const da = getProductDiscountAmountRupee(a);
    const db = getProductDiscountAmountRupee(b);
    if (db !== da) return db - da;
    const ra = rank.get(a.databaseId ?? -1) ?? 999;
    const rb = rank.get(b.databaseId ?? -1) ?? 999;
    return ra - rb;
  });
}
