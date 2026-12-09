import type { Metadata } from "next";

import ProfileForm from "@/components/account/ProfileForm";
import { requirePageUser } from "@/lib/auth-helpers";
import { getPublicUserById } from "@/lib/services/user.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const sessionUser = await requirePageUser("/account");
  const profile = await getPublicUserById(sessionUser.id);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Account</h1>

      <dl className="grid gap-4 rounded-lg border border-neutral-200 bg-white p-6 sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-wide text-neutral-500">Email</dt>
          <dd className="text-sm text-neutral-900">{profile?.email ?? sessionUser.email}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-neutral-500">Role</dt>
          <dd className="text-sm text-neutral-900">{profile?.role ?? sessionUser.role ?? "USER"}</dd>
        </div>
      </dl>

      <ProfileForm name={profile?.name ?? sessionUser.name ?? ""} image={profile?.image ?? ""} />
    </div>
  );
}
