import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md rounded-lg border border-neutral-200 bg-white p-10 text-center">
      <p className="text-sm font-medium uppercase tracking-wide text-neutral-400">404</p>
      <h1 className="mt-2 text-xl font-semibold text-neutral-900">Page not found</h1>
      <p className="mt-2 text-sm text-neutral-600">
        The page you are looking for does not exist or has moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
      >
        Back to the store
      </Link>
    </div>
  );
}
