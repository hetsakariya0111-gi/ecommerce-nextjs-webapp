"use client";

export default function AccountError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-10 text-center">
      <h2 className="text-lg font-semibold text-neutral-900">Something went wrong</h2>
      <p className="mt-2 text-sm text-neutral-600">
        {error.message || "We could not load your account details."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
      >
        Try again
      </button>
    </div>
  );
}
