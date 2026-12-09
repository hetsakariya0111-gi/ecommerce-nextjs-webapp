import type { Metadata } from "next";

import WishlistView from "@/components/WishlistView";
import { getProducts } from "@/lib/services/product.service";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  // Saved ids live on the client, so the catalogue is fetched on the server and
  // narrowed down in the view. The (account) layout already keeps guests out.
  const { products } = await getProducts({ pageSize: 48 });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Wishlist</h1>
      <WishlistView products={products} />
    </div>
  );
}
