"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartItem {
  variantId: string;
  productSlug: string;
  name: string;
  size: string;
  color: string;
  unitPrice: number;
  image: string;
  qty: number;
}

interface CartStoreState {
  items: CartItem[];
  couponCode: string | null;
  discountAmount: number;
  addItem: (item: CartItem) => void;
  updateQty: (variantId: string, delta: number) => void;
  setQty: (variantId: string, qty: number) => void;
  removeItem: (variantId: string) => void;
  setItems: (items: CartItem[]) => void;
  setCoupon: (code: string, discountAmount: number) => void;
  clearCoupon: () => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set) => ({
      items: [],
      couponCode: null,
      discountAmount: 0,

      addItem: (item) =>
        set((state) => {
          const existing = state.items.find(
            (entry) => entry.variantId === item.variantId
          );
          if (existing) {
            return {
              items: state.items.map((entry) =>
                entry.variantId === item.variantId
                  ? { ...entry, qty: Math.min(20, entry.qty + item.qty) }
                  : entry
              ),
            };
          }
          return { items: [...state.items, item] };
        }),

      updateQty: (variantId, delta) =>
        set((state) => ({
          items: state.items
            .map((entry) =>
              entry.variantId === variantId
                ? { ...entry, qty: Math.min(20, entry.qty + delta) }
                : entry
            )
            .filter((entry) => entry.qty > 0),
        })),

      setQty: (variantId, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((entry) => entry.variantId !== variantId)
              : state.items.map((entry) =>
                  entry.variantId === variantId
                    ? { ...entry, qty: Math.min(20, qty) }
                    : entry
                ),
        })),

      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((entry) => entry.variantId !== variantId),
        })),

      setItems: (items) => set({ items }),

      setCoupon: (couponCode, discountAmount) =>
        set({ couponCode, discountAmount }),

      clearCoupon: () => set({ couponCode: null, discountAmount: 0 }),

      clearCart: () => set({ items: [], couponCode: null, discountAmount: 0 }),
    }),
    {
      name: "pikly-cart-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        discountAmount: state.discountAmount,
      }),
    }
  )
);
