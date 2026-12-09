"use server";

import { getCurrentUser } from "@/lib/auth-helpers";
import { clearCart, getCart, mergeGuestCart, saveCart } from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/cart.schema";
import type { CartItem, CartLine } from "@/types/cart";

export interface CartSyncResult {
  success: boolean;
  message: string;
  items: CartItem[];
}

// The store only needs the display fields; slug and stock stay on the server.
function toClientCart(lines: CartLine[]): CartItem[] {
  return lines.map((line) => ({
    productId: line.productId,
    name: line.name,
    price: line.price,
    image: line.image,
    variant: line.variant,
    quantity: line.quantity,
  }));
}

export async function loadCartAction(): Promise<CartSyncResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Not signed in.", items: [] };
  }
  const lines = await getCart(user.id);
  return { success: true, message: "Cart loaded.", items: toClientCart(lines) };
}

// Runs once right after signing in: whatever was in the guest cart gets folded
// into the saved cart and the client switches over to the merged result.
export async function mergeCartAction(input: unknown): Promise<CartSyncResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Not signed in.", items: [] };
  }

  const parsed = cartSyncSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: "Invalid cart payload.", items: [] };
  }

  const lines = await mergeGuestCart(user.id, parsed.data.items);
  return { success: true, message: "Cart merged.", items: toClientCart(lines) };
}

export async function replaceCartAction(input: unknown): Promise<CartSyncResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Not signed in.", items: [] };
  }

  const parsed = cartSyncSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: "Invalid cart payload.", items: [] };
  }

  const lines = await saveCart(user.id, parsed.data.items);
  return { success: true, message: "Cart saved.", items: toClientCart(lines) };
}

export async function clearCartAction(): Promise<{ success: boolean }> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false };
  }
  await clearCart(user.id);
  return { success: true };
}
