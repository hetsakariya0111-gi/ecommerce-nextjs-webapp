"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { updateOrderStatusAction } from "@/actions/order.actions";
import { requiresReason, STATUS_LABELS, type OrderStatus } from "@/lib/order-status";

interface OrderStatusActionsProps {
  orderId: string;
  // The statuses the current role is allowed to move to.
  options: OrderStatus[];
}

export default function OrderStatusActions({ orderId, options }: OrderStatusActionsProps) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  if (options.length === 0) {
    return null;
  }

  const needsNote = options.some((status) => requiresReason(status));

  function update(status: OrderStatus) {
    setMessage("");
    startTransition(async () => {
      const result = await updateOrderStatusAction({ orderId, status, note });
      setMessage(result.message);
      if (result.success) {
        setNote("");
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-3 rounded-lg border border-neutral-200 bg-white p-5">
      <h2 className="text-sm font-semibold text-neutral-900">Update status</h2>

      {needsNote ? (
        <input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Reason (required for cancel, reject or return)"
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
        />
      ) : null}

      <div className="flex flex-wrap gap-2">
        {options.map((status) => (
          <button
            key={status}
            type="button"
            disabled={pending}
            onClick={() => update(status)}
            className="rounded-md border border-neutral-300 px-3.5 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-100 disabled:opacity-50"
          >
            {STATUS_LABELS[status]}
          </button>
        ))}
      </div>

      {message ? <p className="text-sm text-neutral-600">{message}</p> : null}
    </div>
  );
}
