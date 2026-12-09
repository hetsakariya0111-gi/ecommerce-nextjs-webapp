import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-10 text-center">
      <h2 className="text-lg font-semibold text-neutral-900">Product not found</h2>
      <p className="mt-2 text-sm text-neutral-600">
        The product you are looking for may have been removed or moved.
      </p>
      <Link
        href="/products"
        className="mt-6 inline-block rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
      >
        Browse products
      </Link>
    </div>
  );
}
