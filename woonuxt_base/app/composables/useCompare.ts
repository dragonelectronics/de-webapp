import {
  getCompareGroupKey,
  getCompareRoot,
  getCompareType,
  isCompareEligible,
  type CompareProductInput,
} from '~/utils/compare-product';
import { MAX_COMPARE_PRODUCTS } from '~/config/compare-config';

export type CompareItem = {
  databaseId: number;
  groupKey: string;
  typeLabel: string;
  slug: string;
};

/**
 * @name useCompare
 * @description Client-side product compare list (localStorage), max 2 products per group
 */
export function useCompare() {
  const theList = useState<CompareItem[]>('compare', () => []);
  const lastMessage = useState<string | null>('compare-message', () => null);
  const isBarDismissed = useState<boolean>('compare-bar-dismissed', () => false);

  function persist(): void {
    if (!import.meta.client) return;
    localStorage.setItem('compare', JSON.stringify(theList.value));
  }

  function persistBarDismissed(): void {
    if (!import.meta.client) return;
    if (isBarDismissed.value) {
      localStorage.setItem('compare-bar-dismissed', '1');
    } else {
      localStorage.removeItem('compare-bar-dismissed');
    }
  }

  function dismissBar(): void {
    isBarDismissed.value = true;
    persistBarDismissed();
  }

  function showBar(): void {
    isBarDismissed.value = false;
    persistBarDismissed();
  }

  function setMessage(message: string | null): void {
    lastMessage.value = message;
    if (message && import.meta.client) {
      window.setTimeout(() => {
        if (lastMessage.value === message) lastMessage.value = null;
      }, 4000);
    }
  }

  function toCompareItem(product: CompareProductInput): CompareItem | null {
    const databaseId = product.databaseId;
    const slug = product.slug;
    const groupKey = getCompareGroupKey(product);
    const type = getCompareType(product);
    if (!databaseId || !slug || !groupKey || !type) return null;

    return {
      databaseId,
      slug,
      groupKey,
      typeLabel: type.name,
    };
  }

  function addToCompare(product: CompareProductInput): boolean {
    if (!isCompareEligible(product)) {
      setMessage('Compare is not available for this product.');
      return false;
    }

    const item = toCompareItem(product);
    if (!item) {
      setMessage('Unable to add this product to compare.');
      return false;
    }

    if (theList.value.some((entry) => entry.databaseId === item.databaseId)) {
      setMessage('This product is already in your compare list.');
      return false;
    }

    const firstItem = theList.value[0];
    if (firstItem && firstItem.groupKey !== item.groupKey) {
      const existingRootSlug = firstItem.groupKey.includes(':')
        ? firstItem.groupKey.split(':')[0]
        : firstItem.groupKey;
      const newRoot = getCompareRoot(product)?.slug;

      if (newRoot && existingRootSlug !== newRoot) {
        setMessage('You can only compare products in the same category.');
      } else {
        setMessage('You can only compare products of the same type.');
      }
      return false;
    }

    if (theList.value.length >= MAX_COMPARE_PRODUCTS) {
      setMessage(`You can compare up to ${MAX_COMPARE_PRODUCTS} products. Remove one to add another.`);
      return false;
    }

    theList.value = [...theList.value, item];
    persist();
    showBar();
    setMessage(null);
    return true;
  }

  function removeFromCompare(databaseId: number): void {
    theList.value = theList.value.filter((item) => item.databaseId !== databaseId);
    persist();
    if (theList.value.length === 0) showBar();
  }

  function toggleCompare(product: CompareProductInput): boolean {
    if (product.databaseId && isInCompare(product.databaseId)) {
      removeFromCompare(product.databaseId);
      return false;
    }
    return addToCompare(product);
  }

  function isInCompare(databaseId?: number): boolean {
    return databaseId ? theList.value.some((item) => item.databaseId === databaseId) : false;
  }

  const isEmpty = computed(() => theList.value.length === 0);
  const compareCount = computed(() => theList.value.length);
  const isFull = computed(() => theList.value.length >= MAX_COMPARE_PRODUCTS);
  const canCompareNow = computed(() => theList.value.length === MAX_COMPARE_PRODUCTS);

  function getFromLocalStorage(): void {
    if (!import.meta.client) return;
    const stored = localStorage.getItem('compare');
    if (!stored) return;
    try {
      theList.value = JSON.parse(stored) as CompareItem[];
    } catch {
      theList.value = [];
    }
  }

  function clearCompare(): void {
    theList.value = [];
    showBar();
    if (import.meta.client) localStorage.removeItem('compare');
  }

  const isBarVisible = computed(() => compareCount.value > 0 && !isBarDismissed.value);

  function loadBarDismissed(): void {
    if (!import.meta.client) return;
    isBarDismissed.value = localStorage.getItem('compare-bar-dismissed') === '1';
  }

  onMounted(() => {
    getFromLocalStorage();
    loadBarDismissed();
  });

  return {
    theList,
    lastMessage,
    addToCompare,
    removeFromCompare,
    toggleCompare,
    isInCompare,
    isEmpty,
    isFull,
    canCompareNow,
    compareCount,
    clearCompare,
    isCompareEligible,
    isBarVisible,
    dismissBar,
    showBar,
  };
}
