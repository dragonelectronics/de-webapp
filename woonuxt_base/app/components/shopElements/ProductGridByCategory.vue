<script setup lang="ts">
// Shows the current category's products under one heading per sub-category.
// Filters and the Sort menu still apply inside each group.
const props = defineProps<{ parentSlug: string }>();
const { products } = useProducts();

const groups = computed(() => {
  const map = new Map<string, { slug: string; name: string; items: any[] }>();

  for (const product of (products.value || []) as any[]) {
    const categories = product.productCategories?.nodes || [];
    const sub = categories.find((c: any) => c.parent?.node?.slug === props.parentSlug);
    const slug = sub?.slug || 'other';
    if (!map.has(slug)) map.set(slug, { slug, name: sub?.name || 'Other', items: [] });
    map.get(slug)!.items.push(product);
  }

  // A-Z, with "Other" always last
  return [...map.values()].sort(
    (a, b) => Number(a.slug === 'other') - Number(b.slug === 'other') || a.name.localeCompare(b.name),
  );
});

function jumpTo(slug: string) {
  document.getElementById(`cat-${slug}`)?.scrollIntoView({ behavior: 'smooth' });
}
</script>

<template>
  <div v-if="groups.length" class="w-full mb-16">
    <div v-if="groups.length > 1" class="flex flex-wrap gap-2 py-4">
      <button
        v-for="group in groups"
        :key="group.slug"
        type="button"
        class="rounded-full bg-white border border-gray-200 px-4 py-2 text-sm font-semibold hover:border-red-500 hover:text-red-500"
        @click="jumpTo(group.slug)">
        {{ group.name }} ({{ group.items.length }})
      </button>
    </div>

    <section v-for="group in groups" :id="`cat-${group.slug}`" :key="group.slug" class="mt-8 scroll-mt-32">
      <h2 class="text-2xl font-bold border-b-2 border-red-500 pb-2 mb-6">{{ group.name }}</h2>
      <div class="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <ProductCardAlternate v-for="(node, i) in group.items" :key="node.id || i" :node="node" :index="i" />
      </div>
    </section>
  </div>
  <NoProductsFound v-else />
</template>
