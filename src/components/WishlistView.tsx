"use client";

import Link from "next/link";

import ProductGrid from "@/components/ProductGrid";
import { useHydrated } from "@/hooks/useHydrated";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { Product } from "@/types/product";

export default function WishlistView({ products }: { products: Product[] }) {
  const productIds = useWishlistStore((state) => state.productIds);
  const hydrated = useHydrated();

  if (!hydrated) {
    return <p className="text-sm text-neutral-500">Loading wishlist…</p>;
  }

  const saved = products.filter((product) =>
    productIds.includes(String(product._id ?? product.id))
  );

  if (saved.length === 0) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-white p-10 text-center">
        <p className="text-sm text-neutral-600">You have not saved anything yet.</p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return <ProductGrid products={saved} />;
}
