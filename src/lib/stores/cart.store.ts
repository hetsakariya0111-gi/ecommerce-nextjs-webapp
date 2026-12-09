"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CartItem } from "@/types/cart";

export type { CartItem };

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  clearCart: () => void;
  setItems: (items: CartItem[]) => void;
}

// A product with the same variant is the same line; a different variant is not.
function isLine(line: CartItem, productId: string, variant: string): boolean {
  return line.productId === productId && line.variant === variant;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, quantity = 1) =>
        set((state) => {
          const variant = item.variant ?? "";
          const existing = state.items.find((line) => isLine(line, item.productId, variant));
          if (existing) {
            return {
              items: state.items.map((line) =>
                isLine(line, item.productId, variant)
                  ? { ...line, quantity: line.quantity + quantity }
                  : line
              ),
            };
          }
          return { items: [...state.items, { ...item, variant, quantity }] };
        }),
      removeItem: (productId, variant = "") =>
        set((state) => ({
          items: state.items.filter((line) => !isLine(line, productId, variant)),
        })),
      increaseQuantity: (productId, variant = "") =>
        set((state) => ({
          items: state.items.map((line) =>
            isLine(line, productId, variant) ? { ...line, quantity: line.quantity + 1 } : line
          ),
        })),
      // Quantity never drops below 1 - removing is an explicit action.
      decreaseQuantity: (productId, variant = "") =>
        set((state) => ({
          items: state.items.map((line) =>
            isLine(line, productId, variant)
              ? { ...line, quantity: Math.max(1, line.quantity - 1) }
              : line
          ),
        })),
      clearCart: () => set({ items: [] }),
      // Used after a cart merge so the local view matches what is in the account.
      setItems: (items) => set({ items }),
    }),
    { name: "shopkart-cart" }
  )
);

export function cartItemCount(items: CartItem[]): number {
  return items.reduce((total, line) => total + line.quantity, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((total, line) => total + line.price * line.quantity, 0);
}
