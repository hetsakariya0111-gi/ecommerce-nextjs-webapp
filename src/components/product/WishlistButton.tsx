"use client";

import { useHydrated } from "@/hooks/useHydrated";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { cn } from "@/lib/utils";

export default function WishlistButton({ productId }: { productId: string }) {
  const hydrated = useHydrated();
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const saved = useWishlistStore((state) => state.productIds.includes(productId));
  const active = hydrated && saved;

  return (
    <button
      type="button"
      onClick={() => toggleWishlist(productId)}
      aria-pressed={active}
      className={cn(
        "rounded-md border px-4 py-3 text-sm font-medium transition-colors",
        active
          ? "border-neutral-900 text-neutral-900"
          : "border-neutral-300 text-neutral-600 hover:border-neutral-400"
      )}
    >
      {active ? "♥ Saved" : "♡ Save"}
    </button>
  );
}
