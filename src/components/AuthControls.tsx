"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export default function AuthControls() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <span className="px-3 py-2 text-sm text-neutral-400">Account</span>;
  }

  if (!session?.user) {
    return (
      <div className="flex items-center gap-1">
        <Link
          href="/login"
          className="rounded-md px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
        >
          Log in
        </Link>
        <Link
          href="/register"
          className="rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Link
        href="/orders"
        className="hidden rounded-md px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 sm:block"
      >
        Orders
      </Link>
      <Link
        href="/account"
        className="hidden rounded-md px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 sm:block"
      >
        Account
      </Link>
      {session.user.role === "ADMIN" ? (
        <Link
          href="/admin"
          className="hidden rounded-md px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 sm:block"
        >
          Admin
        </Link>
      ) : null}
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
      >
        Sign out
      </button>
    </div>
  );
}
