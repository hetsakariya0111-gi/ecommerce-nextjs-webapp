import Image from "next/image";
import Link from "next/link";

import WishlistButton from "@/components/product/WishlistButton";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/product";

export default function ProductCard({ product }: { product: Product }) {
  const productId = String(product._id ?? product.id);
  const href = `/products/${product.slug || productId}`;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-shadow hover:shadow-sm">
      <div className="absolute right-2.5 top-2.5 z-10">
        <WishlistButton productId={productId} variant="icon" />
      </div>

      <Link href={href} className="flex flex-1 flex-col">
        <div className="relative aspect-square bg-neutral-100">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover"
            />
          ) : null}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-4">
          {product.brand ? (
            <p className="text-xs uppercase tracking-wide text-neutral-500">{product.brand}</p>
          ) : null}
          <h3 className="line-clamp-2 text-sm font-medium text-neutral-900 group-hover:underline">
            {product.name}
          </h3>
          {product.numReviews > 0 ? (
            <p className="text-xs text-neutral-500">
              {product.rating.toFixed(1)} ★ · {product.numReviews} reviews
            </p>
          ) : null}
          <p className="mt-auto pt-2 text-base font-semibold text-neutral-900">
            {formatPrice(product.price)}
          </p>
        </div>
      </Link>
    </div>
  );
}
