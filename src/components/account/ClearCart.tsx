"use client";

import { useEffect } from "react";

import { useCartStore } from "@/lib/stores/cart.store";

// The server empties the saved cart when an order is placed; this drops the
// local copy so the badge and cart page stay in step.
export default function ClearCart() {
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return null;
}
