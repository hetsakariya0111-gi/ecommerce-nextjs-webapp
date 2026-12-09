import type { Metadata } from "next";
import Link from "next/link";

import OrderStatusActions from "@/components/orders/OrderStatusActions";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import { nextStatuses, ORDER_STATUSES, STATUS_LABELS, type OrderStatus } from "@/lib/order-status";
import { getOrders } from "@/lib/services/order.service";
import { cn, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin orders" };

type AdminOrdersProps = {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
};

// Keep the current search when switching tabs, and the tab when paging.
function buildHref(params: { status?: string; q?: string; page?: number }): string {
  const search = new URLSearchParams();
  if (params.status) {
    search.set("status", params.status);
  }
  if (params.q) {
    search.set("q", params.q);
  }
  if (params.page && params.page > 1) {
    search.set("page", String(params.page));
  }
  const query = search.toString();
  return query ? `/admin/orders?${query}` : "/admin/orders";
}

export default async function AdminOrdersPage({ searchParams }: AdminOrdersProps) {
  const params = await searchParams;
  const search = params.q?.trim() ?? "";
  const rawStatus = params.status;
  const isAll = rawStatus === "all";
  const status: OrderStatus | undefined = isAll
    ? undefined
    : ORDER_STATUSES.includes(rawStatus as OrderStatus)
      ? (rawStatus as OrderStatus)
      : ORDER_STATUSES[0];
  const requestedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const { orders, totalPages, total } = await getOrders({ status, search, page, pageSize: 10 });

  const tabs: Array<{ value: OrderStatus | "all"; label: string }> = [
    { value: "all", label: "All" },
    ...ORDER_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] })),
  ];

  const activeTab = isAll ? "all" : (status ?? ORDER_STATUSES[0]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Orders</h1>
        <p className="text-sm text-neutral-500">{total} shown for this filter</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.value}
            href={buildHref({ status: tab.value, q: search || undefined })}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm transition-colors",
              activeTab === tab.value
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-neutral-300 text-neutral-700 hover:bg-neutral-100"
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <form className="flex gap-2" action="/admin/orders">
        <input type="hidden" name="status" value={activeTab} />
        <input
          name="q"
          defaultValue={search}
          placeholder="Search by order number or customer email"
          className="w-full max-w-sm rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
        />
        <button
          type="submit"
          className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100"
        >
          Search
        </button>
      </form>

      {orders.length === 0 ? (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
          No orders match this filter.
        </p>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="space-y-4 rounded-lg border border-neutral-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="text-sm font-medium text-neutral-900 hover:underline"
                  >
                    {order.orderNumber}
                  </Link>
                  <p className="text-xs text-neutral-500">
                    {order.customer?.name || order.customer?.email || "Unknown customer"} ·{" "}
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <span className="text-sm font-semibold text-neutral-900">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>

              <ul className="text-sm text-neutral-600">
                {order.items.map((item) => (
                  <li key={`${item.productId}-${item.variant}`}>
                    {item.quantity} × {item.name}
                    {item.variant ? ` (${item.variant})` : ""}
                  </li>
                ))}
              </ul>

              <OrderStatusActions
                orderId={order.id}
                options={nextStatuses(order.status, "ADMIN")}
              />
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 ? (
        <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
          {page > 1 ? (
            <Link
              href={buildHref({ status, q: search || undefined, page: page - 1 })}
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-100"
            >
              Previous
            </Link>
          ) : (
            <span className="rounded-md border border-neutral-200 px-3 py-1.5 text-sm text-neutral-300">
              Previous
            </span>
          )}
          <span className="text-sm text-neutral-500">
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={buildHref({ status, q: search || undefined, page: page + 1 })}
              className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-100"
            >
              Next
            </Link>
          ) : (
            <span className="rounded-md border border-neutral-200 px-3 py-1.5 text-sm text-neutral-300">
              Next
            </span>
          )}
        </nav>
      ) : null}
    </div>
  );
}
