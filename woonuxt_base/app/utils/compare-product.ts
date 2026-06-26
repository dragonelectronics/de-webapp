import {
  type CompareRowDef,
  getCompareRowsForRoot,
  isCompareEnabledRoot,
  normalizeCompareRootSlug,
  requiresStrictCompareType,
} from '~/config/compare-config';

type CategoryNode = {
  slug?: string;
  name?: string;
  parent?: {
    node?: {
      slug?: string;
      name?: string;
      parent?: { node?: { slug?: string; name?: string } };
    };
  };
};

export type CompareTypeInfo = {
  slug: string;
  name: string;
  rootSlug: string;
  rootName: string;
};

export type CompareProductInput = {
  databaseId?: number;
  name?: string | null;
  slug?: string;
  sku?: string;
  shortDescription?: string | null;
  salePrice?: string | null;
  regularPrice?: string | null;
  rawSalePrice?: string | null;
  rawRegularPrice?: string | null;
  price?: string | null;
  metaData?: Array<{ key?: string; value?: string } | null> | null;
  terms?: { nodes?: Array<{ taxonomyName?: string; slug?: string; name?: string } | null> } | null;
  attributes?: { nodes?: Array<{ name?: string; label?: string; options?: string[] | null } | null> } | null;
  productCategories?: { nodes?: CategoryNode[] } | null;
};

function getCategoryNodes(product: CompareProductInput): CategoryNode[] {
  return product.productCategories?.nodes?.filter(Boolean) as CategoryNode[] ?? [];
}

function resolveRootFromCategory(cat: CategoryNode): { slug: string; name: string } | null {
  const chain: CategoryNode[] = [cat];
  let current = cat.parent?.node;
  while (current) {
    chain.push(current);
    current = current.parent?.node;
  }

  for (const node of chain) {
    if (node.slug && isCompareEnabledRoot(node.slug)) {
      const normalized = normalizeCompareRootSlug(node.slug)!;
      return { slug: normalized, name: node.name ?? normalized };
    }
  }

  return null;
}

export function getCompareRoot(product: CompareProductInput): { slug: string; name: string } | null {
  const nodes = getCategoryNodes(product);
  for (const cat of nodes) {
    const root = resolveRootFromCategory(cat);
    if (root) return root;
  }
  return null;
}

function isDescendantOf(cat: CategoryNode, rootSlug: string): boolean {
  let current: CategoryNode | undefined = cat;
  while (current) {
    if (current.slug === rootSlug) return true;
    current = current.parent?.node;
  }
  return false;
}

function getCategoryDepth(cat: CategoryNode, rootSlug: string): number {
  let depth = 0;
  let current: CategoryNode | undefined = cat;
  while (current && current.slug !== rootSlug) {
    depth++;
    current = current.parent?.node;
  }
  return depth;
}

export function getCompareType(product: CompareProductInput): CompareTypeInfo | null {
  const root = getCompareRoot(product);
  if (!root) return null;

  const nodes = getCategoryNodes(product);
  let bestChild: CategoryNode | null = null;
  let bestDepth = 0;

  for (const cat of nodes) {
    if (!cat.slug || cat.slug === root.slug) continue;
    if (!isDescendantOf(cat, root.slug)) continue;

    const depth = getCategoryDepth(cat, root.slug);
    if (depth > bestDepth) {
      bestDepth = depth;
      bestChild = cat;
    }
  }

  if (bestChild?.slug) {
    return {
      slug: bestChild.slug,
      name: bestChild.name ?? bestChild.slug,
      rootSlug: root.slug,
      rootName: root.name,
    };
  }

  return {
    slug: '__root__',
    name: root.name,
    rootSlug: root.slug,
    rootName: root.name,
  };
}

export function getCompareGroupKey(product: CompareProductInput): string | null {
  const type = getCompareType(product);
  if (!type) return null;
  if (requiresStrictCompareType(type.rootSlug)) {
    return `${type.rootSlug}:${type.slug}`;
  }
  return type.rootSlug;
}

export function isCompareEligible(product: CompareProductInput): boolean {
  return getCompareRoot(product) !== null;
}

export function canCompareProducts(a: CompareProductInput, b: CompareProductInput): boolean {
  const keyA = getCompareGroupKey(a);
  const keyB = getCompareGroupKey(b);
  return Boolean(keyA && keyB && keyA === keyB);
}

export type CompareCellValue =
  | { kind: 'text'; content: string }
  | { kind: 'html'; content: string };

export function htmlToPlainText(html: string): string {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/t[dh]>/gi, ' | ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasHtmlContent(html: string): boolean {
  return Boolean(htmlToPlainText(html));
}

function getMetaHtml(product: CompareProductInput, keys: string[]): string {
  const metaData = product.metaData ?? [];
  for (const key of keys) {
    const meta = metaData.find((m) => m?.key === key);
    if (meta?.value && hasHtmlContent(String(meta.value))) {
      return String(meta.value);
    }
  }
  return '';
}

function getFeaturesHtml(product: CompareProductInput): string {
  const html = product.shortDescription ?? '';
  return hasHtmlContent(html) ? html : '';
}

function textCell(content: string): CompareCellValue {
  return { kind: 'text', content: content || '—' };
}

function htmlCell(html: string): CompareCellValue {
  if (!hasHtmlContent(html)) return textCell('—');
  return { kind: 'html', content: formatCompareSpecHtml(html) };
}

/**
 * Converts backend spec tables into stacked label/value lines for compare cells.
 * Lists and non-table HTML are returned unchanged.
 */
export function formatCompareSpecHtml(html: string): string {
  if (!html || !/<table/i.test(html)) return html;
  if (!import.meta.client || typeof DOMParser === 'undefined') return html;

  try {
    const doc = new DOMParser().parseFromString(`<div class="compare-spec-root">${html}</div>`, 'text/html');
    const root = doc.querySelector('.compare-spec-root');
    if (!root) return html;

    root.querySelectorAll('table').forEach((table) => {
      const lines: string[] = [];
      const headerCells = Array.from(table.querySelectorAll('thead th')).map(
        (el) => el.textContent?.trim() || '',
      );

      table.querySelectorAll('tbody tr').forEach((tr) => {
        const cells = Array.from(tr.children);
        const tds = tr.querySelectorAll('td');
        const rowTitle = tr.querySelector('th[scope="col"]')?.textContent?.trim();

        if (rowTitle && tds.length > 0 && headerCells.length > 1) {
          lines.push(`<div class="compare-spec-block"><div class="compare-spec-block__title">${rowTitle}</div>`);
          tds.forEach((td, i) => {
            const label = headerCells[i + 1] || headerCells[i];
            const value = td.innerHTML.trim();
            if (label && value) {
              lines.push(
                `<div class="compare-spec-line"><span class="compare-spec-line__label">${label}</span><span class="compare-spec-line__value">${value}</span></div>`,
              );
            }
          });
          lines.push('</div>');
          return;
        }

        const rowLabel = tr.querySelector('th[scope="row"]')?.textContent?.trim();
        if (rowLabel && tds.length === 1 && tds[0]) {
          lines.push(
            `<div class="compare-spec-line"><span class="compare-spec-line__label">${rowLabel}</span><span class="compare-spec-line__value">${tds[0].innerHTML.trim()}</span></div>`,
          );
          return;
        }

        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i];
          if (cell?.tagName === 'TH') {
            const label = cell.textContent?.trim();
            const next = cells[i + 1];
            if (label && next?.tagName === 'TD') {
              lines.push(
                `<div class="compare-spec-line"><span class="compare-spec-line__label">${label}</span><span class="compare-spec-line__value">${next.innerHTML.trim()}</span></div>`,
              );
              i++;
            }
          }
        }
      });

      const wrapper = doc.createElement('div');
      wrapper.className = 'compare-spec-formatted';
      wrapper.innerHTML = lines.join('');
      table.replaceWith(wrapper);
    });

    return root.innerHTML;
  } catch {
    return html;
  }
}

function getTermValue(product: CompareProductInput, taxonomy: string): string {
  const terms = product.terms?.nodes ?? [];
  const match = terms.find(
    (t) => t?.taxonomyName === taxonomy || t?.taxonomyName === `_${taxonomy}`,
  );
  return match?.name ?? match?.slug ?? '';
}

function getAttributeValue(product: CompareProductInput, attributeSlug: string): string {
  const attrs = product.attributes?.nodes ?? [];
  const match = attrs.find((a) => {
    const name = (a?.name ?? '').toLowerCase();
    const label = (a?.label ?? '').toLowerCase();
    const slug = attributeSlug.toLowerCase();
    return name === slug || label === slug || name === slug.replace('pa_', '');
  });
  return match?.options?.filter(Boolean).join(', ') ?? '';
}

function formatPrice(product: CompareProductInput): string {
  const raw = product.rawSalePrice || product.rawRegularPrice;
  if (raw) {
    const amount = parseFloat(raw);
    if (!Number.isNaN(amount) && amount > 0) {
      return `Rs ${amount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
    }
  }
  return product.salePrice || product.regularPrice || product.price || '—';
}

export function extractCompareCell(product: CompareProductInput, row: CompareRowDef): CompareCellValue {
  switch (row.source) {
    case 'name':
      return textCell(product.name ?? '—');
    case 'features':
      return htmlCell(getFeaturesHtml(product));
    case 'type':
      return textCell(getCompareType(product)?.name ?? '—');
    case 'sku':
      return textCell(product.sku ?? '—');
    case 'price':
      return textCell(formatPrice(product));
    case 'meta':
      return row.metaKeys?.length ? htmlCell(getMetaHtml(product, row.metaKeys)) : textCell('—');
    case 'term':
      return textCell(row.termTaxonomy ? getTermValue(product, row.termTaxonomy) || '—' : '—');
    case 'attribute':
      return textCell(row.attributeSlug ? getAttributeValue(product, row.attributeSlug) || '—' : '—');
    default:
      return textCell('—');
  }
}

/** @deprecated Use extractCompareCell — kept for plain-text fallbacks */
export function extractCompareValue(product: CompareProductInput, row: CompareRowDef): string {
  const cell = extractCompareCell(product, row);
  if (cell.kind === 'html') return htmlToPlainText(cell.content);
  return cell.content;
}

function cellHasContent(cell: CompareCellValue): boolean {
  if (cell.kind === 'html') return hasHtmlContent(cell.content);
  return Boolean(cell.content && cell.content !== '—');
}

export function buildCompareRows(
  products: CompareProductInput[],
  rootSlug: string,
): Array<{ key: string; label: string; values: CompareCellValue[] }> {
  const rowDefs = getCompareRowsForRoot(rootSlug);

  return rowDefs
    .map((row) => ({
      key: row.key,
      label: row.label,
      values: products.map((p) => extractCompareCell(p, row)),
    }))
    .filter((row) => row.key === 'name' || row.key === 'type' || row.values.some(cellHasContent));
}
