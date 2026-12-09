import type { Metadata } from "next";

import CheckoutForm from "@/components/account/CheckoutForm";
import { requirePageUser } from "@/lib/auth-helpers";
import { getPublicUserById } from "@/lib/services/user.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requirePageUser("/checkout");
  const profile = await getPublicUserById(user.id);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Checkout</h1>
      <CheckoutForm defaultName={profile?.name ?? user.name ?? ""} />
    </div>
  );
}
