import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Terms of service</h1>
      <p className="text-sm leading-relaxed text-neutral-600">
        These terms describe how you may use this storefront. By placing an order you agree to
        provide accurate account and delivery information and to pay the listed price for the items
        in your cart.
      </p>
      <p className="text-sm leading-relaxed text-neutral-600">
        Products, prices and availability are subject to change. We may cancel an order if an item
        turns out to be unavailable or if we detect fraudulent activity.
      </p>
      <p className="text-sm leading-relaxed text-neutral-600">
        This is a demonstration project, so no real payments are processed and no physical goods are
        shipped.
      </p>
    </div>
  );
}
