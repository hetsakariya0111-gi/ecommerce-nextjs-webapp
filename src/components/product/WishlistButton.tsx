"use client";

import { useHydrated } from "@/hooks/useHydrated";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  productId: string;
  variant?: "default" | "icon";
}

export default function WishlistButton({ productId, variant = "default" }: WishlistButtonProps) {
  const hydrated = useHydrated();
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const saved = useWishlistStore((state) => state.productIds.includes(productId));
  const active = hydrated && saved;

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={() => toggleWishlist(productId)}
        aria-pressed={active}
        aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full border bg-white/90 text-sm shadow-xs backdrop-blur-xs transition-colors",
          active
            ? "border-neutral-900 text-red-600"
            : "border-neutral-200 text-neutral-600 hover:border-neutral-400 hover:text-neutral-900"
        )}
      >
        {active ? "♥" : "♡"}
      </button>
    );
  }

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
