"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { placeOrderAction } from "@/actions/order.actions";
import { useHydrated } from "@/hooks/useHydrated";
import { SHIPPING_FEE } from "@/lib/constants";
import { cartSubtotal, useCartStore } from "@/lib/stores/cart.store";
import { placeOrderSchema, type PlaceOrderInput } from "@/lib/validations/order.schema";
import { formatPrice } from "@/lib/utils";

const fieldClass =
  "w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900";

export default function CheckoutForm({ defaultName }: { defaultName: string }) {
  const hydrated = useHydrated();
  const items = useCartStore((state) => state.items);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PlaceOrderInput>({
    resolver: zodResolver(placeOrderSchema),
    defaultValues: {
      shippingAddress: {
        fullName: defaultName,
        phone: "",
        addressLine: "",
        city: "",
        state: "",
        pincode: "",
      },
    },
  });

  function onSubmit(values: PlaceOrderInput) {
    setMessage("");
    startTransition(async () => {
      try {
        const result = await placeOrderAction(values);
        // A successful order redirects, so we only ever land here on failure.
        if (!result.success) {
          setMessage(result.message);
        }
      } catch {
        setMessage("Could not place the order right now. Please try again.");
      }
    });
  }

  if (hydrated && items.length === 0) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-white p-10 text-center">
        <p className="text-sm text-neutral-600">Your cart is empty, so there is nothing to check out.</p>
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
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4 rounded-lg border border-neutral-200 bg-white p-6 sm:grid-cols-2"
      >
        <div className="space-y-1 sm:col-span-2">
          <label htmlFor="fullName" className="text-sm font-medium text-neutral-900">
            Full name
          </label>
          <input
            id="fullName"
            aria-describedby={errors.shippingAddress?.fullName ? "fullName-error" : undefined}
            {...register("shippingAddress.fullName")}
            className={fieldClass}
          />
          {errors.shippingAddress?.fullName ? (
            <p id="fullName-error" role="alert" className="text-sm text-red-600">
              {errors.shippingAddress.fullName.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1 sm:col-span-2">
          <label htmlFor="addressLine" className="text-sm font-medium text-neutral-900">
            Address
          </label>
          <input
            id="addressLine"
            aria-describedby={errors.shippingAddress?.addressLine ? "addressLine-error" : undefined}
            {...register("shippingAddress.addressLine")}
            className={fieldClass}
          />
          {errors.shippingAddress?.addressLine ? (
            <p id="addressLine-error" role="alert" className="text-sm text-red-600">
              {errors.shippingAddress.addressLine.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label htmlFor="city" className="text-sm font-medium text-neutral-900">
            City
          </label>
          <input
            id="city"
            aria-describedby={errors.shippingAddress?.city ? "city-error" : undefined}
            {...register("shippingAddress.city")}
            className={fieldClass}
          />
          {errors.shippingAddress?.city ? (
            <p id="city-error" role="alert" className="text-sm text-red-600">
              {errors.shippingAddress.city.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label htmlFor="state" className="text-sm font-medium text-neutral-900">
            State
          </label>
          <input
            id="state"
            aria-describedby={errors.shippingAddress?.state ? "state-error" : undefined}
            {...register("shippingAddress.state")}
            className={fieldClass}
          />
          {errors.shippingAddress?.state ? (
            <p id="state-error" role="alert" className="text-sm text-red-600">
              {errors.shippingAddress.state.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label htmlFor="pincode" className="text-sm font-medium text-neutral-900">
            Pincode
          </label>
          <input
            id="pincode"
            aria-describedby={errors.shippingAddress?.pincode ? "pincode-error" : undefined}
            {...register("shippingAddress.pincode")}
            className={fieldClass}
          />
          {errors.shippingAddress?.pincode ? (
            <p id="pincode-error" role="alert" className="text-sm text-red-600">
              {errors.shippingAddress.pincode.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label htmlFor="phone" className="text-sm font-medium text-neutral-900">
            Phone
          </label>
          <input
            id="phone"
            aria-describedby={errors.shippingAddress?.phone ? "phone-error" : undefined}
            {...register("shippingAddress.phone")}
            className={fieldClass}
          />
          {errors.shippingAddress?.phone ? (
            <p id="phone-error" role="alert" className="text-sm text-red-600">
              {errors.shippingAddress.phone.message}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <p className="rounded-md bg-neutral-50 p-3 text-sm text-neutral-600">
            Payment method: <span className="font-medium text-neutral-900">Cash on delivery</span>
          </p>
        </div>

        {message ? (
          <p role="alert" className="text-sm text-red-600 sm:col-span-2">
            {message}
          </p>
        ) : null}

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-md bg-neutral-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:bg-neutral-300"
          >
            {pending ? "Placing order…" : `Place order · ${formatPrice(total)}`}
          </button>
        </div>
      </form>

      <aside className="h-fit space-y-4 rounded-lg border border-neutral-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-neutral-900">Order summary</h2>
        <ul className="space-y-2 text-sm text-neutral-600">
          {items.map((line) => (
            <li key={`${line.productId}::${line.variant}`} className="flex justify-between gap-3">
              <span>
                {line.quantity} × {line.name}
              </span>
              <span className="text-neutral-900">{formatPrice(line.price * line.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-neutral-200 pt-4 text-sm text-neutral-600">
          <span>Subtotal</span>
          <span className="text-neutral-900">{formatPrice(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-sm text-neutral-600">
          <span>Shipping</span>
          <span className="text-neutral-900">{formatPrice(SHIPPING_FEE)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-neutral-200 pt-4 text-sm text-neutral-600">
          <span>Total</span>
          <span className="text-base font-semibold text-neutral-900">{formatPrice(total)}</span>
        </div>
      </aside>
    </div>
  );
}
