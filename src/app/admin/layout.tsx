import Link from "next/link";
import type { ReactNode } from "react";

import NavLink from "@/components/NavLink";
import { getCurrentUser } from "@/lib/auth-helpers";

// The admin shell. Pages and Server Actions still check the role on their own -
// this guard is here so a non-admin never even sees the navigation.
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-white p-10 text-center">
        <h1 className="text-lg font-semibold text-neutral-900">Admin area</h1>
        <p className="mt-2 text-sm text-neutral-600">You need to sign in to view this page.</p>
        <Link
          href="/login?callbackUrl=/admin"
          className="mt-4 inline-block rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="rounded-lg border border-neutral-200 bg-white p-10 text-center">
        <h1 className="text-lg font-semibold text-neutral-900">Access denied</h1>
        <p className="mt-2 text-sm text-neutral-600">
          This area is only available to store administrators.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100"
        >
          Back to store
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[200px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:h-fit">
        <nav className="flex flex-wrap gap-1 lg:flex-col">
          <NavLink href="/admin" block>
            Dashboard
          </NavLink>
          <NavLink href="/admin/orders" block>
            Orders
          </NavLink>
          <NavLink href="/admin/products" block>
            Products
          </NavLink>
        </nav>
      </aside>
      <div>{children}</div>
    </div>
  );
}
