import type { Metadata } from "next";
import Link from "next/link";

import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import { requirePageUser } from "@/lib/auth-helpers";
import { getOrdersForUser } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requirePageUser("/dashboard");
  const { orders, total } = await getOrdersForUser(user.id, { pageSize: 5 });

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Dashboard</h1>
          <p className="text-sm text-neutral-600">
            Signed in as {user.name || user.email}
            {user.role === "ADMIN" ? " · Admin" : ""}
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link href="/account" className="text-neutral-600 transition-colors hover:text-neutral-900">
            Profile
          </Link>
          {user.role === "ADMIN" ? (
            <Link href="/admin" className="text-neutral-600 transition-colors hover:text-neutral-900">
              Admin
            </Link>
          ) : null}
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-neutral-200 bg-white p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-500">Orders</p>
          <p className="mt-2 text-xl font-semibold text-neutral-900">{total}</p>
        </div>
        <Link
          href="/wishlist"
          className="rounded-lg border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-400"
        >
          <p className="text-xs uppercase tracking-wide text-neutral-500">Wishlist</p>
          <p className="mt-2 text-sm font-medium text-neutral-900">Review saved items</p>
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-neutral-200 bg-white p-5 transition-colors hover:border-neutral-400"
        >
          <p className="text-xs uppercase tracking-wide text-neutral-500">Shop</p>
          <p className="mt-2 text-sm font-medium text-neutral-900">Continue shopping</p>
        </Link>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Recent orders
          </h2>
          <Link
            href="/orders"
            className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
          >
            View all →
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="rounded-lg border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
            You have not placed any orders yet.
          </p>
        ) : (
          <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
            {orders.map((order) => (
              <li key={order.id} className="flex items-center justify-between gap-4 p-4">
                <div>
                  <Link
                    href={`/orders/${order.id}`}
                    className="text-sm font-medium text-neutral-900 hover:underline"
                  >
                    {order.orderNumber}
                  </Link>
                  <p className="text-xs text-neutral-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <span className="text-sm font-semibold text-neutral-900">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
