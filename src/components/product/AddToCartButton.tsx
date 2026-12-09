"use client";

import { useState } from "react";

import { useCartStore } from "@/lib/stores/cart.store";

interface AddToCartButtonProps {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  disabled?: boolean;
}

export default function AddToCartButton({
  productId,
  name,
  price,
  image,
  variant,
  quantity,
  disabled = false,
}: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  function handleClick() {
    addItem({ productId, name, price, image, variant }, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      className="w-full rounded-md bg-neutral-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
    >
      {disabled ? "Out of stock" : added ? "Added to cart" : "Add to cart"}
    </button>
  );
}
