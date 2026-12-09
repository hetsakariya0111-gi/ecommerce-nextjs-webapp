"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
    >
      ← Back
    </button>
  );
}
