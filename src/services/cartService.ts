import { NOVA_PRODUCTS } from '../data/novaProducts';
import type { CartItem, Product } from '../types/nova';

const CART_STORAGE_KEY = 'nova_gadgets_cart_v1';

export function loadCartFromStorage(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartItem).productId === 'string' &&
        typeof (item as CartItem).quantity === 'number' &&
        (item as CartItem).quantity > 0
    );
  } catch {
    return [];
  }
}

export function saveCartToStorage(items: CartItem[]): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function getProductById(productId: string): Product | undefined {
  return NOVA_PRODUCTS.find((p) => p.id === productId);
}

export function clampQuantityToStock(productId: string, requestedQty: number): number {
  const product = getProductById(productId);
  if (!product || product.stockQuantity <= 0) return 0;
  return Math.max(1, Math.min(requestedQty, product.stockQuantity));
}

export function calculateCartSummary(items: CartItem[]) {
  let totalItems = 0;
  let subtotalNgn = 0;

  for (const item of items) {
    const product = getProductById(item.productId);
    if (!product) continue;
    const validQty = Math.min(item.quantity, product.stockQuantity);
    if (validQty <= 0) continue;
    totalItems += validQty;
    subtotalNgn += product.priceNgn * validQty;
  }

  return {
    totalItems,
    subtotalNgn,
    totalNgn: subtotalNgn,
  };
}
