import type { Metadata } from "next";
import Link from "next/link";

import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import { STATUS_LABELS, type OrderStatus } from "@/lib/order-status";
import { getDashboardStats } from "@/lib/services/stats.service";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin dashboard" };

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();
  const { revenue, orderCounts } = stats;

  const money = [
    { label: "Today", value: revenue.today },
    { label: "Yesterday", value: revenue.yesterday },
    { label: "This week", value: revenue.thisWeek },
    { label: "Last week", value: revenue.lastWeek },
    { label: "All time", value: revenue.total },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Dashboard</h1>
        <Link
          href="/admin/orders?status=PENDING"
          className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
        >
          Review pending orders →
        </Link>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Revenue</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {money.map((card) => (
            <div key={card.label} className="rounded-lg border border-neutral-200 bg-white p-5">
              <p className="text-xs uppercase tracking-wide text-neutral-500">{card.label}</p>
              <p className="mt-2 text-xl font-semibold text-neutral-900">
                {formatPrice(card.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Orders</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-lg border border-neutral-900 bg-neutral-900 p-5 text-white">
            <p className="text-xs uppercase tracking-wide text-white/70">Total</p>
            <p className="mt-2 text-xl font-semibold">{stats.totalOrders}</p>
          </div>
          {(Object.keys(orderCounts) as OrderStatus[]).map((status) => (
            <Link
              key={status}
              href={`/admin/orders?status=${status}`}
              className="rounded-lg border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-400"
            >
              <p className="text-xs uppercase tracking-wide text-neutral-500">
                {STATUS_LABELS[status]}
              </p>
              <p className="mt-2 text-xl font-semibold text-neutral-900">{orderCounts[status]}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Recent orders
          </h2>
          {stats.recentOrders.length === 0 ? (
            <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
              No orders yet.
            </p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
              <table className="w-full text-sm">
                <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-medium text-neutral-900 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="text-xs text-neutral-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-neutral-600">
                        {order.customer?.name || order.customer?.email || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-neutral-900">
                        {formatPrice(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section className="space-y-3 rounded-lg border border-neutral-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-neutral-900">Low stock</h2>
            {stats.lowStockProducts.length === 0 ? (
              <p className="text-sm text-neutral-500">Everything is well stocked.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {stats.lowStockProducts.map((product) => (
                  <li key={product.id} className="flex items-center justify-between gap-3">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="truncate text-neutral-700 hover:text-neutral-900 hover:underline"
                    >
                      {product.name}
                    </Link>
                    <span className="shrink-0 font-medium text-red-600">{product.stock} left</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-neutral-200 bg-white p-5">
              <p className="text-xs uppercase tracking-wide text-neutral-500">Products</p>
              <p className="mt-2 text-xl font-semibold text-neutral-900">{stats.totalProducts}</p>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-white p-5">
              <p className="text-xs uppercase tracking-wide text-neutral-500">Customers</p>
              <p className="mt-2 text-xl font-semibold text-neutral-900">{stats.totalUsers}</p>
            </div>
          </section>

          <Link
            href="/admin/products/new"
            className="block rounded-lg bg-neutral-900 px-5 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Add a product
          </Link>
        </aside>
      </div>
    </div>
  );
}
