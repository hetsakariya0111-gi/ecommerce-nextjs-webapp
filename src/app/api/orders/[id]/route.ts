import { auth } from "@/auth";
import { getOrderById, updateOrderStatus } from "@/lib/services/order.service";
import { updateOrderStatusSchema } from "@/lib/validations/order.schema";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const order = await getOrderById(id);

    if (!order) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }
    // A signed-in user probing someone else's id gets a 403, not the order.
    if (session.user.role !== "ADMIN" && order.userId !== session.user.id) {
      return Response.json({ error: "Not your order" }, { status: 403 });
    }
    return Response.json(order, { status: 200 });
  } catch (error) {
    console.error("[api/orders/:id] GET failed:", error);
    return Response.json({ error: "Unable to load order" }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ error: "Expected a JSON object body" }, { status: 400 });
  }

  const parsed = updateOrderStatusSchema.safeParse({ orderId: id, ...(body as Record<string, unknown>) });
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const actorRole = session.user.role === "ADMIN" ? "ADMIN" : "USER";

  try {
    const result = await updateOrderStatus({
      orderId: id,
      status: parsed.data.status,
      actorId: session.user.id,
      actorRole,
      note: parsed.data.note,
    });

    if (!result.ok) {
      const statusByReason: Record<string, number> = {
        "not-found": 404,
        "not-allowed": 409,
        "reason-required": 400,
        "window-expired": 409,
        conflict: 409,
      };
      return Response.json(
        { error: result.reason },
        { status: statusByReason[result.reason] ?? 400 }
      );
    }

    return Response.json(result.order, { status: 200 });
  } catch (error) {
    console.error("[api/orders/:id] PATCH failed:", error);
    return Response.json({ error: "Unable to update order" }, { status: 500 });
  }
}
