"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { deleteProductAction } from "@/actions/product.actions";

export default function ProductRowActions({ id }: { id: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function remove() {
    if (!window.confirm("Delete this product? Products on existing orders are hidden instead.")) {
      return;
    }
    setMessage("");
    startTransition(async () => {
      const result = await deleteProductAction(id);
      setMessage(result.message);
      if (result.success) {
        router.refresh();
      }
    });
  }

  return (
    <div className="flex items-center justify-end gap-3">
      {message ? <span className="text-xs text-neutral-500">{message}</span> : null}
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        className="text-sm font-medium text-red-600 transition-colors hover:text-red-700 disabled:opacity-50"
      >
        Delete
      </button>
    </div>
  );
}
