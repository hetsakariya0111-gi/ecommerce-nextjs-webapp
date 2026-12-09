import { STATUS_LABELS } from "@/lib/order-status";
import type { StatusHistoryRecord } from "@/lib/services/order.service";

export default function OrderTimeline({ history }: { history: StatusHistoryRecord[] }) {
  if (history.length === 0) {
    return <p className="text-sm text-neutral-500">No status history yet.</p>;
  }

  return (
    <ol className="space-y-4 border-l border-neutral-200 pl-4">
      {history.map((entry, index) => (
        <li key={`${entry.status}-${index}`} className="relative">
          <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-neutral-900" />
          <p className="text-sm font-medium text-neutral-900">
            {STATUS_LABELS[entry.status]}
            <span className="ml-2 text-xs font-normal uppercase tracking-wide text-neutral-400">
              {entry.role}
            </span>
          </p>
          {entry.note ? <p className="text-sm text-neutral-600">{entry.note}</p> : null}
          <p className="text-xs text-neutral-400">{new Date(entry.changedAt).toLocaleString()}</p>
        </li>
      ))}
    </ol>
  );
}
