import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ProductListItemDto } from '@/types/api';

export type CartItem = {
  productId: number;
  name: string;
  priceUsd: number;
  priceRub: number;
  price: number;
  thumbnail: string | null;
  qty: number;
};

type CartState = {
  items: Record<number, CartItem>;
  add: (
    p: Pick<ProductListItemDto, 'id' | 'name' | 'priceUsd' | 'thumbnail'> & {
      priceRub: number;
      price: number;
    },
    qty?: number
  ) => void;
  setQty: (productId: number, qty: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: {},
      add: (p, qty = 1) => {
        if (p.priceRub == null || p.price == null) return;
        const items = { ...get().items };
        const existing = items[p.id];
        const nextQty = (existing?.qty ?? 0) + qty;
        items[p.id] = {
          productId: p.id,
          name: p.name,
          priceUsd: p.priceUsd,
          priceRub: p.priceRub,
          price: p.price,
          thumbnail: p.thumbnail,
          qty: nextQty
        };
        set({ items });
      },
      setQty: (productId, qty) => {
        const items = { ...get().items };
        if (qty <= 0) {
          delete items[productId];
          set({ items });
          return;
        }
        const existing = items[productId];
        if (!existing) return;
        items[productId] = { ...existing, qty };
        set({ items });
      },
      remove: (productId) => {
        const items = { ...get().items };
        delete items[productId];
        set({ items });
      },
      clear: () => set({ items: {} })
    }),
    { name: 'avtotrend_cart_v2' }
  )
);

export function cartCount(items: Record<number, CartItem>) {
  return Object.values(items).reduce((a, i) => a + i.qty, 0);
}

export function cartTotalRub(items: Record<number, CartItem>) {
  return Object.values(items).reduce((a, i) => a + i.qty * (i.priceRub ?? 0), 0);
}
