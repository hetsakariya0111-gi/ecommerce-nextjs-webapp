import { STATUS_LABELS, type OrderStatus } from "@/lib/order-status";
import { cn } from "@/lib/utils";

const tone: Record<OrderStatus, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  SHIPPED: "bg-indigo-50 text-indigo-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-neutral-100 text-neutral-600",
  REJECTED: "bg-red-50 text-red-700",
  RETURN_REQUESTED: "bg-orange-50 text-orange-700",
  RETURNED: "bg-neutral-100 text-neutral-600",
  RETURN_REJECTED: "bg-red-50 text-red-700",
};

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", tone[status])}>
      {STATUS_LABELS[status]}
    </span>
  );
}
