"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";

import { loadCartAction, mergeCartAction, replaceCartAction } from "@/actions/cart.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import type { CartItem } from "@/types/cart";

function toInput(items: CartItem[]) {
  return items.map((line) => ({
    productId: line.productId,
    variant: line.variant,
    quantity: line.quantity,
  }));
}

const SYNCED_USER_KEY = "shopkart-cart-synced-user";

// Bridges the local (guest) cart and the saved (account) cart. Signs in -> the
// guest lines are merged into the DB cart and the local view adopts the result;
// signs out -> the local cart is dropped. While signed in, edits are mirrored
// back so the DB stays the source of truth at checkout.
export default function CartSync() {
  const { data: session, status } = useSession();
  const setItems = useCartStore((state) => state.setItems);
  const clearCart = useCartStore((state) => state.clearCart);
  const items = useCartStore((state) => state.items);

  const previousStatus = useRef<typeof status | null>(null);
  const merging = useRef(false);

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    const wasAuthenticated = previousStatus.current === "authenticated";
    const isAuthenticated = status === "authenticated";
    const firstRun = previousStatus.current === null;
    previousStatus.current = status;

    const userId = session?.user?.id ?? "";
    const syncedUser =
      typeof window !== "undefined" ? window.sessionStorage.getItem(SYNCED_USER_KEY) : null;
    const needsOAuthMountSync = firstRun && isAuthenticated && Boolean(userId) && syncedUser !== userId;

    if ((isAuthenticated && !wasAuthenticated && !firstRun) || needsOAuthMountSync) {
      merging.current = true;
      const guestItems = toInput(useCartStore.getState().items);
      const request = guestItems.length
        ? mergeCartAction({ items: guestItems })
        : loadCartAction();
      request
        .then((result) => {
          if (result.success) {
            setItems(result.items);
            if (typeof window !== "undefined" && userId) {
              window.sessionStorage.setItem(SYNCED_USER_KEY, userId);
            }
          }
        })
        .finally(() => {
          merging.current = false;
        });
      return;
    }

    if (!isAuthenticated && wasAuthenticated) {
      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem(SYNCED_USER_KEY);
      }
      clearCart();
    }
  }, [status, session?.user?.id, setItems, clearCart]);

  useEffect(() => {
    if (status !== "authenticated" || merging.current) {
      return;
    }
    // Small delay so quick +/- taps collapse into one write.
    const timer = window.setTimeout(() => {
      void replaceCartAction({ items: toInput(items) });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [items, status]);

  return null;
}
