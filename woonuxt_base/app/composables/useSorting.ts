import { isCategorySortEnabled } from '~/config/category-sort';

// Example: ?orderby=price&order=asc

export function useSorting() {
  const route = useRoute();
  const router = useRouter();
  const { updateProductList } = useProducts();

  const orderQuery = useState<string>('order', () => '');

  orderQuery.value = route.query.orderby as string;

  function getOrderQuery(): { orderBy: string; order: string } {
    return { orderBy: route.query.orderby as string, order: route.query.order as string };
  }

  function setOrderQuery(orderby: string, order?: string, replace = false): void {
    const query = { ...route.query, orderby: orderby ?? undefined, order: order ?? undefined };
    orderQuery.value = orderby;
    if (replace) {
      router.replace({ query });
    } else {
      router.push({ query });
    }
    updateProductList();
  }

  const isSortingActive = computed<boolean>(() => !!(route.query.orderby || route.query.order));

  // Returns the product's subcategory name within the current root category page
  function getSubcategoryName(product: Product, rootSlug: string): string {
    const nodes = ((product as any)?.productCategories?.nodes || []) as Array<{
      slug?: string;
      name?: string;
      parent?: { node?: { slug?: string } } | null;
    }>;
    // 1) Prefer a direct child of the current page category
    const child = nodes.find((c) => c.parent?.node?.slug === rootSlug);
    if (child?.name) return child.name;
    // 2) Otherwise any category that isn't the page category itself
    const other = nodes.find((c) => c.slug && c.slug !== rootSlug);
    if (other?.name) return other.name;
    // 3) Fallback: the page category name
    return nodes.find((c) => c.slug === rootSlug)?.name || '';
  }

  function sortProducts(products: Product[]): Product[] {
    const orderQuery = getOrderQuery();
    const rootSlug = (route.params.categorySlug as string) || '';
    let orderby: string = orderQuery.orderBy || 'price';
    // Category sort only applies on the enabled category pages
    if (orderby === 'category' && !isCategorySortEnabled(rootSlug)) orderby = 'price';
    const order: string = orderQuery.order || 'ASC';

    return products.sort((a: Product, b: Product) => {
      // Format values for sorting
      const aDate: any = a.date ? new Date(a.date).getTime() : 0;
      const bDate: any = b.date ? new Date(b.date).getTime() : 0;
      const aPrice = a.rawPrice ? parseFloat([...a.rawPrice.split(',')].reduce((a, b) => String(Math.max(Number(a), Number(b))))) : 0;
      const bPrice = b.rawPrice ? parseFloat([...b.rawPrice.split(',')].reduce((a, b) => String(Math.max(Number(a), Number(b))))) : 0;
      const aSalePrice: number = a.rawSalePrice ? parseFloat([...a.rawSalePrice.split(',')].reduce((a, b) => String(Math.max(Number(a), Number(b))))) : 0;
      const aRegularPrice: number = a.rawRegularPrice ? parseFloat([...a.rawRegularPrice.split(',')].reduce((a, b) => String(Math.max(Number(a), Number(b))))) : 0;
      const bSalePrice: number = b.rawSalePrice ? parseFloat([...b.rawSalePrice.split(',')].reduce((a, b) => String(Math.max(Number(a), Number(b))))) : 0;
      const bRegularPrice: number = b.rawRegularPrice ? parseFloat([...b.rawRegularPrice.split(',')].reduce((a, b) => String(Math.max(Number(a), Number(b))))) : 0;
      const aDiscount: number = a.onSale ? Math.round(((aSalePrice - aRegularPrice) / aRegularPrice) * 100) : 0;
      const bDiscount: number = b.onSale ? Math.round(((bSalePrice - bRegularPrice) / bRegularPrice) * 100) : 0;
      const aName: string = a.name || '';
      const bName: string = b.name || '';
      const aRating: number = a.averageRating || 0;
      const bRating: number = b.averageRating || 0;

      switch (orderby) {
        case 'price':
          return order !== 'DESC' ? aPrice - bPrice : bPrice - aPrice;
        case 'rating':
          return order !== 'DESC' ? bRating - aRating : aRating - bRating;
        case 'discount':
          return order !== 'DESC' ? bDiscount - aDiscount : aDiscount - bDiscount;
        case 'category': {
          const aCat = getSubcategoryName(a, rootSlug);
          const bCat = getSubcategoryName(b, rootSlug);
          const byCat = order !== 'DESC'
            ? aCat.localeCompare(bCat, undefined, { sensitivity: 'base' })
            : bCat.localeCompare(aCat, undefined, { sensitivity: 'base' });
          return byCat !== 0 ? byCat : aName.localeCompare(bName, undefined, { sensitivity: 'base' });
        }
        case 'alphabetically':
          return order !== 'DESC' ? aName.localeCompare(bName) : bName.localeCompare(aName);
        default:
          return order !== 'DESC' ? aDate - bDate : bDate - aDate;
      }
    });
  }

  return { getOrderQuery, setOrderQuery, isSortingActive, orderQuery, sortProducts };
}
