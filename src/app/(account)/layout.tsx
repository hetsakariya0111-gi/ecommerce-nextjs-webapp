import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import NavLink from "@/components/NavLink";
import { getCurrentUser } from "@/lib/auth-helpers";

// Everything under (account) needs a signed-in visitor. Server Actions and
// pages still re-check on their own; this just keeps guests out of the shell.
export default async function AccountLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <nav className="flex flex-wrap items-center gap-1 border-b border-neutral-200 pb-3">
        <NavLink href="/account">Profile</NavLink>
        <NavLink href="/orders">My orders</NavLink>
        <NavLink href="/wishlist">Wishlist</NavLink>
      </nav>
      {children}
    </div>
  );
}
