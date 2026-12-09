import type { Metadata } from "next";

import WishlistView from "@/components/WishlistView";
import { requirePageUser } from "@/lib/auth-helpers";
import { getProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  await requirePageUser("/wishlist");

  // Saved ids live on the client, so the catalogue is fetched on the server and
  // narrowed down in the view.
  const { products } = await getProducts({ pageSize: 100 });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Wishlist</h1>
      <WishlistView products={products} />
    </div>
  );
}
