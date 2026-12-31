import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  calculateCartSummary,
  clampQuantityToStock,
  getProductById,
  loadCartFromStorage,
  saveCartToStorage,
} from '../services/cartService';
import type { CartItem } from '../types/nova';

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotalNgn: number;
  totalNgn: number;
  addToCart: (productId: string, quantity?: number) => { ok: boolean; message: string };
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => loadCartFromStorage());

  useEffect(() => {
    saveCartToStorage(items);
  }, [items]);

  const addToCart = useCallback((productId: string, quantity = 1) => {
    const product = getProductById(productId);
    if (!product) {
      return { ok: false, message: 'Product could not be found.' };
    }
    if (product.stockQuantity <= 0 || product.availability === 'Out of Stock') {
      return { ok: false, message: `${product.name} is currently out of stock.` };
    }

    let capped = false;
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      const currentQty = existing ? existing.quantity : 0;
      const desiredQty = currentQty + quantity;
      const nextQty = clampQuantityToStock(productId, desiredQty);
      if (desiredQty > product.stockQuantity) {
        capped = true;
      }
      if (existing) {
        return prev.map((i) => (i.productId === productId ? { ...i, quantity: nextQty } : i));
      }
      return [...prev, { productId, quantity: nextQty }];
    });

    if (capped) {
      return {
        ok: true,
        message: `Added to cart (capped at maximum available stock of ${product.stockQuantity}).`,
      };
    }
    return { ok: true, message: `${product.name} added to your cart.` };
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    const clamped = clampQuantityToStock(productId, quantity);
    setItems((prev) => {
      if (clamped <= 0) return prev.filter((i) => i.productId !== productId);
      return prev.map((i) => (i.productId === productId ? { ...i, quantity: clamped } : i));
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const summary = useMemo(() => calculateCartSummary(items), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems: summary.totalItems,
      subtotalNgn: summary.subtotalNgn,
      totalNgn: summary.totalNgn,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [items, summary, addToCart, updateQuantity, removeFromCart, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
