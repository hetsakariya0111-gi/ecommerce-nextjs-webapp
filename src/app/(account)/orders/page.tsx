import type { Metadata } from "next";
import Link from "next/link";

import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import { requirePageUser } from "@/lib/auth-helpers";
import { ORDER_STATUSES, STATUS_LABELS, type OrderStatus } from "@/lib/order-status";
import { getOrdersForUser } from "@/lib/services/order.service";
import { cn, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "My orders" };

const filters = [
  { value: "", label: "All" },
  ...ORDER_STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] })),
];

type OrdersPageProps = {
  searchParams: Promise<{ status?: string }>;
};

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const user = await requirePageUser("/orders");
  const params = await searchParams;
  const status = ORDER_STATUSES.includes(params.status as OrderStatus)
    ? (params.status as OrderStatus)
    : undefined;

  const { orders } = await getOrdersForUser(user.id, { status, pageSize: 50 });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">My orders</h1>

      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Link
            key={filter.value || "all"}
            href={filter.value ? `/orders?status=${filter.value}` : "/orders"}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm transition-colors",
              (status ?? "") === filter.value
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-neutral-300 text-neutral-700 hover:bg-neutral-100"
            )}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
          No orders here yet.
        </p>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded-lg border border-neutral-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-neutral-900">{order.orderNumber}</p>
                  <p className="text-xs text-neutral-500">
                    {new Date(order.createdAt).toLocaleString()} · {order.items.length}{" "}
                    {order.items.length === 1 ? "item" : "items"}
                  </p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>

              <ul className="mt-3 space-y-1 text-sm text-neutral-600">
                {order.items.map((item) => (
                  <li key={`${item.productId}-${item.variant}`}>
                    {item.quantity} × {item.name}
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-neutral-900">
                  Total {formatPrice(order.total)}
                </p>
                <Link
                  href={`/orders/${order.id}`}
                  className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
                >
                  View order
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
