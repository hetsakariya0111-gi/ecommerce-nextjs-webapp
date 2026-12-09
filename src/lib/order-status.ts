export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type ActorRole = "USER" | "ADMIN";

interface Transition {
  to: OrderStatus;
  by: ActorRole[];
}

// The single source of truth for the order state machine. Both the server
// (validation) and the UI (which buttons to show) read from this map.
const TRANSITIONS: Record<OrderStatus, Transition[]> = {
  PENDING: [
    { to: "CONFIRMED", by: ["ADMIN"] },
    { to: "REJECTED", by: ["ADMIN"] },
    { to: "CANCELLED", by: ["USER", "ADMIN"] },
  ],
  CONFIRMED: [
    { to: "SHIPPED", by: ["ADMIN"] },
    { to: "REJECTED", by: ["ADMIN"] },
    { to: "CANCELLED", by: ["USER", "ADMIN"] },
  ],
  SHIPPED: [{ to: "DELIVERED", by: ["ADMIN"] }],
  DELIVERED: [{ to: "RETURN_REQUESTED", by: ["USER"] }],
  RETURN_REQUESTED: [
    { to: "RETURNED", by: ["ADMIN"] },
    { to: "RETURN_REJECTED", by: ["ADMIN"] },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const TERMINAL_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

// Reaching any of these puts the stock back on the shelf.
export const RESTOCK_STATUSES: OrderStatus[] = ["CANCELLED", "REJECTED", "RETURNED"];

// A sale becomes revenue once the order is delivered; a return reverses it.
export const REVENUE_SALE_STATUS: OrderStatus = "DELIVERED";
export const REVENUE_REFUND_STATUS: OrderStatus = "RETURNED";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  RETURN_REQUESTED: "Return requested",
  RETURNED: "Returned",
  RETURN_REJECTED: "Return rejected",
};

export function canTransition(from: OrderStatus, to: OrderStatus, role: ActorRole): boolean {
  const allowed = TRANSITIONS[from] ?? [];
  return allowed.some((transition) => transition.to === to && transition.by.includes(role));
}

// Only the moves the given role is allowed to make right now.
export function nextStatuses(from: OrderStatus, role: ActorRole): OrderStatus[] {
  return (TRANSITIONS[from] ?? [])
    .filter((transition) => transition.by.includes(role))
    .map((transition) => transition.to);
}

// Cancelling, rejecting and returning need a short written reason.
export function requiresReason(to: OrderStatus): boolean {
  return (
    to === "CANCELLED" ||
    to === "REJECTED" ||
    to === "RETURN_REQUESTED" ||
    to === "RETURNED" ||
    to === "RETURN_REJECTED"
  );
}

export function isTerminal(status: OrderStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}
