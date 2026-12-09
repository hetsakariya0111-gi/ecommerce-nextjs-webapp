import type { Metadata } from "next";
import { redirect } from "next/navigation";

import RegisterForm from "@/components/auth/RegisterForm";
import { getCurrentUser } from "@/lib/auth-helpers";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Create account" };

type RegisterPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const { callbackUrl } = await searchParams;

  // Already signed in? Send them on rather than showing a sign-up form.
  const user = await getCurrentUser();
  if (user) {
    redirect(safeRedirectPath(callbackUrl, "/dashboard"));
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Create account</h1>
        <p className="text-sm text-neutral-600">It takes a moment and keeps your cart in sync.</p>
      </header>
      <RegisterForm callbackUrl={callbackUrl} />
    </div>
  );
}
