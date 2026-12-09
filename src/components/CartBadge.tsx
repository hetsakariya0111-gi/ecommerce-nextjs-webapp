"use client";

import Link from "next/link";

import { useHydrated } from "@/hooks/useHydrated";
import { cartItemCount, useCartStore } from "@/lib/stores/cart.store";

export default function CartBadge() {
  const items = useCartStore((state) => state.items);
  const hydrated = useHydrated();
  const count = hydrated ? cartItemCount(items) : 0;

  return (
    <Link
      href="/cart"
      className="relative rounded-md px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
    >
      Cart
      {count > 0 ? (
        <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-900 px-1.5 text-xs font-semibold text-white">
          {count}
        </span>
      ) : null}
    </Link>
  );
}