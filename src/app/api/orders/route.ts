import type { NextRequest } from "next/server";

import { auth } from "@/auth";
import { getOrders, getOrdersForUser, placeOrder } from "@/lib/services/order.service";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-status";
import { placeOrderSchema } from "@/lib/validations/order.schema";

function statusParam(value: string | null): OrderStatus | undefined {
  return ORDER_STATUSES.includes(value as OrderStatus) ? (value as OrderStatus) : undefined;
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  const params = request.nextUrl.searchParams;
  const status = statusParam(params.get("status"));
  const page = Number(params.get("page")) || 1;
  const pageSize = Number(params.get("pageSize")) || 10;

  try {
    // Admins can browse every order; everyone else is scoped to their own.
    const result =
      session.user.role === "ADMIN"
        ? await getOrders({ status, search: params.get("search") ?? undefined, page, pageSize })
        : await getOrdersForUser(session.user.id, { status, page, pageSize });
    return Response.json(result, { status: 200 });
  } catch (error) {
    console.error("[api/orders] GET failed:", error);
    return Response.json({ error: "Unable to load orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  const parsed = placeOrderSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const result = await placeOrder(session.user.id, parsed.data.shippingAddress);
    if (!result.ok) {
      const status = result.reason === "out-of-stock" ? 409 : 400;
      return Response.json({ error: result.reason }, { status });
    }
    return Response.json(result.order, { status: 201 });
  } catch (error) {
    console.error("[api/orders] POST failed:", error);
    return Response.json({ error: "Unable to place order" }, { status: 500 });
  }
}
