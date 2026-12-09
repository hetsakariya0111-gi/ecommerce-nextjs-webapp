import Link from "next/link";
import { notFound } from "next/navigation";

import ClearCart from "@/components/account/ClearCart";
import { requirePageUser } from "@/lib/auth-helpers";
import { getOrderForUser } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type OrderSuccessProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderSuccessPage({ params }: OrderSuccessProps) {
  const user = await requirePageUser("/orders");
  const { id } = await params;
  const order = await getOrderForUser(id, user.id);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ClearCart />

      <div className="rounded-lg border border-green-200 bg-green-50 p-10 text-center">
        <h1 className="text-xl font-semibold text-green-900">Order placed</h1>
        <p className="mt-2 text-sm text-green-800">
          Thanks! Your order <span className="font-medium">{order.orderNumber}</span> has been
          received and is now pending.
        </p>
        <p className="mt-1 text-sm text-green-800">
          {formatPrice(order.total)} · Cash on delivery
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <Link
            href={`/orders/${order.id}`}
            className="rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            View order
          </Link>
          <Link
            href="/products"
            className="rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
