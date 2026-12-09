"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth-helpers";
import { placeOrder, updateOrderStatus } from "@/lib/services/order.service";
import { placeOrderSchema, updateOrderStatusSchema } from "@/lib/validations/order.schema";
import type { ActorRole } from "@/lib/order-status";

export async function placeOrderAction(input: unknown): Promise<ActionResult> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return actionFail("Please sign in to place your order.");
  }

  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail("Please check your delivery details.", parsed.error.flatten().fieldErrors);
  }

  let orderId: string;
  try {
    const result = await placeOrder(user.id, parsed.data.shippingAddress);
    if (!result.ok) {
      return result.reason === "empty-cart"
        ? actionFail("Your cart is empty.")
        : actionFail("One or more items just sold out. Please review your cart.");
    }
    orderId = result.order.id;
  } catch (error) {
    console.error("[order.actions] placeOrder failed:", error);
    return actionFail("Could not place the order right now. Please try again.");
  }

  revalidatePath("/orders");
  // redirect throws, so it stays outside the try/catch above.
  redirect(`/orders/${orderId}/success`);
}

// Used by both the customer (cancel / request return) and the admin (any move).
// The session decides which side of the state machine they can touch.
export async function updateOrderStatusAction(input: unknown): Promise<ActionResult> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return actionFail("Please sign in first.");
  }

  const parsed = updateOrderStatusSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail("Invalid status change.", parsed.error.flatten().fieldErrors);
  }

  const { orderId, status, note } = parsed.data;
  const role: ActorRole = user.role === "ADMIN" ? "ADMIN" : "USER";

  try {
    const result = await updateOrderStatus({
      orderId,
      status,
      actorId: user.id,
      actorRole: role,
      note,
    });

    if (!result.ok) {
      return actionFail(statusMessage(result.reason));
    }
  } catch (error) {
    console.error("[order.actions] updateStatus failed:", error);
    return actionFail("Could not update the order.");
  }

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin");
  return actionOk("Order updated.");
}

function statusMessage(reason: string): string {
  switch (reason) {
    case "not-found":
      return "That order no longer exists.";
    case "not-allowed":
      return "That change is not allowed from the order's current status.";
    case "reason-required":
      return "Please add a short reason.";
    case "window-expired":
      return "The return window for this order has closed.";
    case "conflict":
      return "Someone else just updated this order. Reload and try again.";
    default:
      return "Could not update the order.";
  }
}
