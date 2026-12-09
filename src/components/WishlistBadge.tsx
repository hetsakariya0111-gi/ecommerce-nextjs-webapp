"use client";

import Link from "next/link";

import { useHydrated } from "@/hooks/useHydrated";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function WishlistBadge() {
  const productIds = useWishlistStore((state) => state.productIds);
  const hydrated = useHydrated();
  const count = hydrated ? productIds.length : 0;

  return (
    <Link
      href="/wishlist"
      className="rounded-md px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
    >
      Wishlist
      {count > 0 ? (
        <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-200 px-1.5 text-xs font-semibold text-neutral-800">
          {count}
        </span>
      ) : null}
    </Link>
  );
}