"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";

import { useHydrated } from "@/hooks/useHydrated";
import { SHIPPING_FEE } from "@/lib/constants";
import { cartSubtotal, useCartStore } from "@/lib/stores/cart.store";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const hydrated = useHydrated();
  const { data: session } = useSession();
  const items = useCartStore((state) => state.items);
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  // Guests can fill a cart, but checkout needs an account - send them to login
  // and straight back here afterwards.
  const checkoutHref = session?.user ? "/checkout" : "/login?callbackUrl=%2Fcheckout";

  if (!hydrated) {
    return <p className="text-sm text-neutral-500">Loading cart…</p>;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-white p-10 text-center">
        <h1 className="text-lg font-semibold text-neutral-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-neutral-600">Add a few products to get started.</p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Browse products
        </Link>
      </div>
    );
  }

  const subtotal = cartSubtotal(items);
  const total = subtotal + SHIPPING_FEE;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Your cart</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
          {items.map((line) => (
            <li key={`${line.productId}::${line.variant}`} className="flex items-center gap-4 p-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-neutral-100">
                {line.image ? (
                  <Image src={line.image} alt={line.name} fill sizes="64px" className="object-cover" />
                ) : null}
              </div>

              <div className="flex-1">
                <p className="text-sm font-medium text-neutral-900">{line.name}</p>
                {line.variant ? (
                  <p className="text-xs text-neutral-500">Option: {line.variant}</p>
                ) : null}
                <p className="text-sm text-neutral-500">{formatPrice(line.price)}</p>
              </div>

              <div className="inline-flex items-center rounded-md border border-neutral-300">
                <button
                  type="button"
                  onClick={() => decreaseQuantity(line.productId, line.variant)}
                  aria-label="Decrease quantity"
                  className="h-8 w-8 text-neutral-700 transition-colors hover:bg-neutral-100"
                >
                  −
                </button>
                <span className="w-9 text-center text-sm tabular-nums text-neutral-900">
                  {line.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => increaseQuantity(line.productId, line.variant)}
                  aria-label="Increase quantity"
                  className="h-8 w-8 text-neutral-700 transition-colors hover:bg-neutral-100"
                >
                  +
                </button>
              </div>

              <p className="w-20 text-right text-sm font-medium text-neutral-900">
                {formatPrice(line.price * line.quantity)}
              </p>

              <button
                type="button"
                onClick={() => removeItem(line.productId, line.variant)}
                className="text-sm text-neutral-500 transition-colors hover:text-neutral-900"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>

        <aside className="h-fit space-y-4 rounded-lg border border-neutral-200 bg-white p-6">
          <div className="flex items-center justify-between text-sm text-neutral-600">
            <span>Subtotal</span>
            <span className="text-base font-semibold text-neutral-900">{formatPrice(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-sm text-neutral-600">
            <span>Shipping</span>
            <span className="text-neutral-900">{formatPrice(SHIPPING_FEE)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-neutral-200 pt-4 text-sm text-neutral-600">
            <span>Total</span>
            <span className="text-base font-semibold text-neutral-900">{formatPrice(total)}</span>
          </div>

          <Link
            href={checkoutHref}
            className="block w-full rounded-md bg-neutral-900 px-5 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Proceed to checkout
          </Link>
          <button
            type="button"
            onClick={clearCart}
            className="w-full rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
          >
            Clear cart
          </button>
        </aside>
      </div>
    </div>
  );
}
