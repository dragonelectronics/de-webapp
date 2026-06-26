<script setup lang="ts">
import { buildCompareRows, getCompareRoot, type CompareProductInput } from '~/utils/compare-product';
import { buildProductPath, type ProductPathInput } from '~/utils/build-product-path';

const props = defineProps<{
  products: CompareProductInput[];
}>();

const { removeFromCompare } = useCompare();
const { generateProductUrl } = useHelpers();

const rootSlug = computed(() => getCompareRoot(props.products[0] ?? {})?.slug ?? '');

const rows = computed(() => {
  if (!props.products.length || !rootSlug.value) return [];
  return buildCompareRows(props.products, rootSlug.value);
});

function productUrl(product: CompareProductInput): string {
  return generateProductUrl(product as Product) || buildProductPath(product as unknown as ProductPathInput) || '#';
}

function productImage(product: CompareProductInput): string {
  const image = (product as Product).image?.sourceUrl;
  return image || '/images/placeholder.jpg';
}

function cellClass(key: string): string[] {
  return [
    'compare-table__value',
    key === 'name' ? 'compare-table__value--name' : '',
  ];
}
</script>

<template>
  <div class="compare-table-wrap w-full">
    <table class="compare-table w-full border-collapse text-sm table-fixed">
      <thead>
        <tr>
          <th
            v-for="product in products"
            :key="product.databaseId"
            class="compare-table__product-head"
            scope="col"
          >
            <div class="flex flex-col items-center gap-2 p-2">
              <button
                type="button"
                class="self-end text-gray-400 hover:text-accent text-xs"
                @click="product.databaseId && removeFromCompare(product.databaseId)"
              >
                Remove
              </button>
              <NuxtLink :to="productUrl(product)" class="block w-full max-w-[120px] sm:max-w-[140px]">
                <img
                  :src="productImage(product)"
                  :alt="product.name || 'Product'"
                  loading="lazy"
                  decoding="async"
                  class="w-full aspect-square object-contain"
                />
              </NuxtLink>
            </div>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.key">
          <td
            v-for="(cell, index) in row.values"
            :key="`${row.key}-${index}`"
            :class="cellClass(row.key)"
          >
            <p class="compare-row-label">{{ row.label }}</p>
            <div
              v-if="cell.kind === 'html'"
              class="compare-cell-rich"
              v-html="cell.content"
            />
            <p v-else class="compare-cell-text">{{ cell.content }}</p>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.compare-table {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
}

.compare-table__product-head {
  padding: 8px 4px;
  vertical-align: top;
  border-bottom: 1px solid #e5e7eb;
  background: #fff;
  width: 50%;
}

.compare-table__value {
  padding: 10px 8px;
  text-align: center;
  color: #4b5563;
  border-bottom: 1px solid #e5e7eb;
  vertical-align: top;
  word-break: break-word;
}

.compare-table__value--name .compare-cell-text {
  font-weight: 600;
  color: #111827;
}

.compare-row-label {
  margin: 0 0 0.5rem;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #9ca3af;
  text-align: center;
}

.compare-cell-text {
  margin: 0;
  text-align: center;
  font-size: 0.8125rem;
  line-height: 1.45;
}

.compare-cell-rich {
  font-size: 0.8125rem;
  line-height: 1.45;
  text-align: center;
}

.compare-table tbody tr:last-child .compare-table__value {
  border-bottom: none;
}

/* Bullet lists (features) — centered */
.compare-cell-rich :deep(ul),
.compare-cell-rich :deep(ol) {
  margin: 0 auto;
  padding: 0;
  text-align: center;
  list-style-position: inside;
}

.compare-cell-rich :deep(li) {
  margin-bottom: 0.4rem;
  text-align: center;
}

.compare-cell-rich :deep(li:last-child) {
  margin-bottom: 0;
}

/* Formatted spec lines — centered */
.compare-cell-rich :deep(.compare-spec-block) {
  margin-bottom: 0.5rem;
  text-align: center;
}

.compare-cell-rich :deep(.compare-spec-block:last-child) {
  margin-bottom: 0;
}

.compare-cell-rich :deep(.compare-spec-block__title) {
  font-weight: 700;
  color: #111827;
  margin-bottom: 0.35rem;
  text-align: center;
}

.compare-cell-rich :deep(.compare-spec-line) {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.1rem;
  padding: 0.35rem 0;
  border-bottom: 1px solid #f3f4f6;
  text-align: center;
}

.compare-cell-rich :deep(.compare-spec-line:last-child) {
  border-bottom: none;
}

.compare-cell-rich :deep(.compare-spec-line__label) {
  font-weight: 600;
  color: #374151;
  font-size: 0.75rem;
  text-align: center;
}

.compare-cell-rich :deep(.compare-spec-line__value) {
  color: #4b5563;
  text-align: center;
}

.compare-cell-rich :deep(p) {
  margin: 0.5rem 0 0;
  font-size: 0.7rem;
  color: #6b7280;
  text-align: center;
  line-height: 1.35;
}
</style>
