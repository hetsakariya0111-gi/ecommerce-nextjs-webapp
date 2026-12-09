import mongoose from "mongoose";

import { SHIPPING_FEE } from "@/lib/constants";
import { connectToDatabase } from "@/lib/mongodb";
import {
  canTransition,
  requiresReason,
  RESTOCK_STATUSES,
  REVENUE_REFUND_STATUS,
  REVENUE_SALE_STATUS,
  type ActorRole,
  type OrderStatus,
} from "@/lib/order-status";
import { clearCart, getCart } from "@/lib/services/cart.service";
import { escapeRegExp } from "@/lib/utils";
import { RETURN_WINDOW_MS, type ShippingAddressInput } from "@/lib/validations/order.schema";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";

export interface OrderLineRecord {
  productId: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
}

export interface StatusHistoryRecord {
  status: OrderStatus;
  role: string;
  note: string;
  changedAt: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customer?: { name: string; email: string };
  items: OrderLineRecord[];
  shippingAddress: ShippingAddressInput;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: StatusHistoryRecord[];
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface LeanItem {
  product: unknown;
  name: string;
  image?: string;
  price: number;
  variant?: string;
  quantity: number;
}

interface LeanStatusEntry {
  status?: OrderStatus;
  role?: string;
  note?: string;
  changedAt?: Date;
}

interface LeanOrder {
  _id: unknown;
  orderNumber: string;
  user: unknown;
  items?: LeanItem[];
  shippingAddress: ShippingAddressInput;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod?: string;
  status?: OrderStatus;
  statusHistory?: LeanStatusEntry[];
  deliveredAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

function refId(ref: unknown): string {
  if (ref && typeof ref === "object") {
    const value = ref as { _id?: unknown };
    if (value._id !== undefined) {
      return String(value._id);
    }
  }
  return String(ref ?? "");
}

function readCustomer(ref: unknown): { name: string; email: string } | undefined {
  if (ref && typeof ref === "object" && "email" in ref) {
    const user = ref as { name?: string; email?: string };
    return { name: user.name ?? "", email: user.email ?? "" };
  }
  return undefined;
}

function toOrder(doc: LeanOrder): OrderRecord {
  const customer = readCustomer(doc.user);
  return {
    id: String(doc._id),
    orderNumber: doc.orderNumber,
    userId: refId(doc.user),
    customer,
    items: (doc.items ?? []).map((item) => ({
      productId: refId(item.product),
      name: item.name,
      image: item.image ?? "",
      price: item.price,
      variant: item.variant ?? "",
      quantity: item.quantity,
    })),
    shippingAddress: doc.shippingAddress,
    subtotal: doc.subtotal,
    shippingFee: doc.shippingFee,
    total: doc.total,
    paymentMethod: "COD",
    status: doc.status ?? "PENDING",
    statusHistory: (doc.statusHistory ?? []).map((entry) => ({
      status: entry.status ?? "PENDING",
      role: entry.role ?? "SYSTEM",
      note: entry.note ?? "",
      changedAt: (entry.changedAt ?? new Date()).toISOString(),
    })),
    deliveredAt: doc.deliveredAt ? doc.deliveredAt.toISOString() : null,
    createdAt: (doc.createdAt ?? new Date()).toISOString(),
    updatedAt: (doc.updatedAt ?? doc.createdAt ?? new Date()).toISOString(),
  };
}

// Human-friendly, still unique enough to survive a busy checkout.
function makeOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SK-${stamp}${suffix}`;
}

async function restock(items: Array<{ product: unknown; quantity: number }>): Promise<void> {
  await Promise.all(
    items.map((item) =>
      Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
    )
  );
}

export type PlaceOrderResult =
  | { ok: true; order: OrderRecord }
  | { ok: false; reason: "empty-cart" | "out-of-stock" };

// The server owns every number here: prices come from the catalogue and stock
// is reserved with a conditional update so two buyers cannot take the last unit.
export async function placeOrder(
  userId: string,
  shippingAddress: ShippingAddressInput
): Promise<PlaceOrderResult> {
  await connectToDatabase();

  const lines = await getCart(userId);
  if (lines.length === 0) {
    return { ok: false, reason: "empty-cart" };
  }

  const reserved: Array<{ productId: string; quantity: number }> = [];
  for (const line of lines) {
    const updated = await Product.findOneAndUpdate(
      { _id: line.productId, isActive: true, stock: { $gte: line.quantity } },
      { $inc: { stock: -line.quantity } },
      { new: true }
    );
    if (!updated) {
      // Put back whatever we already took before telling the buyer the bad news.
      await restock(reserved.map((item) => ({ product: item.productId, quantity: item.quantity })));
      return { ok: false, reason: "out-of-stock" };
    }
    reserved.push({ productId: line.productId, quantity: line.quantity });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const shippingFee = SHIPPING_FEE;

  const order = await Order.create({
    orderNumber: makeOrderNumber(),
    user: userId,
    items: lines.map((line) => ({
      product: line.productId,
      name: line.name,
      image: line.image,
      price: line.price,
      variant: line.variant,
      quantity: line.quantity,
    })),
    shippingAddress,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: userId,
        role: "USER",
        note: "Order placed",
        changedAt: new Date(),
      },
    ],
  });

  await clearCart(userId);

  return { ok: true, order: toOrder(order.toObject() as unknown as LeanOrder) };
}

export interface OrderListQuery {
  status?: OrderStatus;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedOrders {
  orders: OrderRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

async function paginateOrders(
  query: Record<string, unknown>,
  page: number,
  pageSize: number
): Promise<PaginatedOrders> {
  const [docs, total] = await Promise.all([
    Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean<LeanOrder[]>(),
    Order.countDocuments(query),
  ]);

  return {
    orders: docs.map(toOrder),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getOrdersForUser(
  userId: string,
  { status, page = 1, pageSize = 10 }: OrderListQuery = {}
): Promise<PaginatedOrders> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(userId)) {
    return { orders: [], total: 0, page, pageSize, totalPages: 1 };
  }
  const query: Record<string, unknown> = { user: userId };
  if (status) {
    query.status = status;
  }
  return paginateOrders(query, Math.max(1, page), pageSize);
}

// Admin view - the search box matches an order number or a customer email.
export async function getOrders({
  status,
  search,
  page = 1,
  pageSize = 10,
}: OrderListQuery = {}): Promise<PaginatedOrders> {
  await connectToDatabase();

  const query: Record<string, unknown> = {};
  if (status) {
    query.status = status;
  }
  if (search?.trim()) {
    const pattern = new RegExp(escapeRegExp(search.trim()), "i");
    const matched = await User.find({ email: pattern })
      .select("_id")
      .lean<Array<{ _id: mongoose.Types.ObjectId }>>();
    query.$or = [{ orderNumber: pattern }, { user: { $in: matched.map((user) => user._id) } }];
  }

  return paginateOrders(query, Math.max(1, page), pageSize);
}

export async function getOrderForUser(
  orderId: string,
  userId: string
): Promise<OrderRecord | null> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(orderId)) {
    return null;
  }
  const doc = await Order.findOne({ _id: orderId, user: userId })
    .populate("user", "name email")
    .lean<LeanOrder | null>();
  return doc ? toOrder(doc) : null;
}

export async function getOrderById(orderId: string): Promise<OrderRecord | null> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(orderId)) {
    return null;
  }
  const doc = await Order.findById(orderId)
    .populate("user", "name email")
    .lean<LeanOrder | null>();
  return doc ? toOrder(doc) : null;
}

export async function getRecentOrders(limit = 5): Promise<OrderRecord[]> {
  await connectToDatabase();
  const docs = await Order.find({})
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean<LeanOrder[]>();
  return docs.map(toOrder);
}

export type StatusUpdateResult =
  | { ok: true; order: OrderRecord }
  | {
      ok: false;
      reason: "not-found" | "not-allowed" | "reason-required" | "window-expired" | "conflict";
    };

interface UpdateOrderStatusParams {
  orderId: string;
  status: OrderStatus;
  actorId: string;
  actorRole: ActorRole;
  note?: string;
}

// Every status change goes through here: one transition map, one place that
// restocks, stamps deliveredAt and writes the revenue ledger row.
export async function updateOrderStatus({
  orderId,
  status,
  actorId,
  actorRole,
  note,
}: UpdateOrderStatusParams): Promise<StatusUpdateResult> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(orderId)) {
    return { ok: false, reason: "not-found" };
  }

  const order = await Order.findById(orderId).lean<LeanOrder | null>();
  if (!order) {
    return { ok: false, reason: "not-found" };
  }

  const current = (order.status ?? "PENDING") as OrderStatus;
  if (!canTransition(current, status, actorRole)) {
    return { ok: false, reason: "not-allowed" };
  }
  if (requiresReason(status) && !note?.trim()) {
    return { ok: false, reason: "reason-required" };
  }

  if (actorRole === "USER") {
    if (refId(order.user) !== actorId) {
      return { ok: false, reason: "not-allowed" };
    }
    if (status === "RETURN_REQUESTED") {
      const deliveredAt = order.deliveredAt ? new Date(order.deliveredAt).getTime() : 0;
      if (!deliveredAt || Date.now() - deliveredAt > RETURN_WINDOW_MS) {
        return { ok: false, reason: "window-expired" };
      }
    }
  }

  const set: Record<string, unknown> = { status };
  if (status === "DELIVERED") {
    set.deliveredAt = new Date();
  }

  // Tying the update to the status we read makes the change atomic - a second
  // click or a concurrent admin just gets a conflict instead of a double move.
  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: current },
    {
      $set: set,
      $push: {
        statusHistory: {
          status,
          changedBy: mongoose.isValidObjectId(actorId) ? actorId : undefined,
          role: actorRole,
          note: note?.trim() ?? "",
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  ).lean<LeanOrder | null>();

  if (!updated) {
    return { ok: false, reason: "conflict" };
  }

  await applyStatusSideEffects(updated, status);

  return { ok: true, order: toOrder(updated) };
}

async function applyStatusSideEffects(order: LeanOrder, status: OrderStatus): Promise<void> {
  if (status === REVENUE_SALE_STATUS) {
    await RevenueEntry.create({ order: order._id, type: "SALE", amount: order.total });
  }
  if (status === REVENUE_REFUND_STATUS) {
    await RevenueEntry.create({ order: order._id, type: "REFUND", amount: -order.total });
  }
  if (RESTOCK_STATUSES.includes(status)) {
    await restock(order.items ?? []);
  }
}

export async function countOrdersForUser(userId: string): Promise<number> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(userId)) {
    return 0;
  }
  return Order.countDocuments({ user: userId });
}
