import type { Metadata } from "next";
import { redirect } from "next/navigation";

import LoginForm from "@/components/auth/LoginForm";
import { isGoogleEnabled } from "@/auth";
import { getCurrentUser } from "@/lib/auth-helpers";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Log in" };

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { callbackUrl } = await searchParams;

  // A signed-in visitor has no reason to see the login form.
  const user = await getCurrentUser();
  if (user) {
    redirect(safeRedirectPath(callbackUrl, "/dashboard"));
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Welcome back</h1>
        <p className="text-sm text-neutral-600">Sign in to see your orders and check out faster.</p>
      </header>
      <LoginForm googleEnabled={isGoogleEnabled} callbackUrl={callbackUrl} />
    </div>
  );
}
