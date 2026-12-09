import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import OrderStatusActions from "@/components/orders/OrderStatusActions";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import OrderTimeline from "@/components/orders/OrderTimeline";
import { nextStatuses } from "@/lib/order-status";
import { getOrderById } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type AdminOrderDetailProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: AdminOrderDetailProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `Order ${id.slice(-6)}` };
}

export default async function AdminOrderDetailPage({ params }: AdminOrderDetailProps) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  const options = nextStatuses(order.status, "ADMIN");
  const { shippingAddress } = order;

  return (
    <div className="space-y-6">
      <Link
        href="/admin/orders"
        className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
      >
        ← Back to orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            {order.orderNumber}
          </h1>
          <p className="text-sm text-neutral-500">
            Placed {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
            {order.items.map((item) => (
              <li key={`${item.productId}-${item.variant}`} className="flex items-center gap-4 p-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-neutral-100">
                  {item.image ? (
                    <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                  ) : null}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-neutral-900">{item.name}</p>
                  {item.variant ? (
                    <p className="text-xs text-neutral-500">Option: {item.variant}</p>
                  ) : null}
                  <p className="text-sm text-neutral-500">
                    {item.quantity} × {formatPrice(item.price)}
                  </p>
                </div>
                <p className="text-sm font-medium text-neutral-900">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <section className="space-y-3 rounded-lg border border-neutral-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-neutral-900">Status timeline</h2>
            <OrderTimeline history={order.statusHistory} />
          </section>

          {options.length > 0 ? <OrderStatusActions orderId={order.id} options={options} /> : null}
        </div>

        <aside className="space-y-6">
          <section className="space-y-2 rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-600">
            <h2 className="text-sm font-semibold text-neutral-900">Customer</h2>
            <p className="text-neutral-900">{shippingAddress.fullName}</p>
            <p>{order.customer?.email ?? "—"}</p>
          </section>

          <section className="space-y-2 rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-600">
            <h2 className="text-sm font-semibold text-neutral-900">Delivery address</h2>
            <p className="text-neutral-900">{shippingAddress.fullName}</p>
            <p>{shippingAddress.addressLine}</p>
            <p>
              {shippingAddress.city}, {shippingAddress.state} {shippingAddress.pincode}
            </p>
            <p>{shippingAddress.phone}</p>
          </section>

          <section className="space-y-2 rounded-lg border border-neutral-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-neutral-900">Summary</h2>
            <div className="space-y-2 text-sm text-neutral-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-neutral-900">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-neutral-900">{formatPrice(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-2 font-semibold text-neutral-900">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
              <p className="pt-2 text-xs uppercase tracking-wide text-neutral-400">
                {order.paymentMethod}
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
