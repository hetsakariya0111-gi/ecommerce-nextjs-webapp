"use client";

import { useState } from "react";

import AddToCartButton from "@/components/product/AddToCartButton";
import QuantitySelector from "@/components/product/QuantitySelector";
import VariantSelector from "@/components/product/VariantSelector";
import WishlistButton from "@/components/product/WishlistButton";
import type { ProductVariant } from "@/types/product";

interface ProductActionsProps {
  productId: string;
  name: string;
  basePrice: number;
  image: string;
  stock: number;
  variants: ProductVariant[];
}

// The only stateful part of the product page: which variant is picked and how
// many. Everything here stays on the client; the page itself renders on the
// server.
export default function ProductActions({
  productId,
  name,
  basePrice,
  image,
  stock,
  variants,
}: ProductActionsProps) {
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);

  const variant = variants.find((item) => item.id === variantId);
  const price = basePrice + (variant?.priceModifier ?? 0);
  const availableStock = variant?.stock ?? stock;

  return (
    <div className="space-y-5">
      {variants.length > 0 ? (
        <VariantSelector variants={variants} selectedId={variantId} onChange={setVariantId} />
      ) : null}

      <QuantitySelector value={quantity} onChange={setQuantity} max={Math.max(1, availableStock)} />

      <div className="flex gap-3">
        <div className="flex-1">
          <AddToCartButton
            productId={productId}
            name={name}
            price={price}
            image={image}
            variant={variantId}
            quantity={quantity}
            disabled={availableStock <= 0}
          />
        </div>
        <WishlistButton productId={productId} />
      </div>
    </div>
  );
}
