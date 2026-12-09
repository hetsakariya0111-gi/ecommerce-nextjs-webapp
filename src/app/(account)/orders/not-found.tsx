import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-10 text-center">
      <h2 className="text-lg font-semibold text-neutral-900">Order not found</h2>
      <p className="mt-2 text-sm text-neutral-600">
        We could not find that order. It may have been removed, or it belongs to a different account.
      </p>
      <Link
        href="/orders"
        className="mt-6 inline-block rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
      >
        Back to orders
      </Link>
    </div>
  );
}
