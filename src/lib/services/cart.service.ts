import mongoose from "mongoose";

import { connectToDatabase } from "@/lib/mongodb";
import { getProductsByIds, unitPrice } from "@/lib/services/product.service";
import type { CartLine } from "@/types/cart";
import type { CartItemInput } from "@/lib/validations/cart.schema";
import Cart from "@/models/Cart";

export type { CartLine };

interface RawCartItem {
  product: unknown;
  variant?: string;
  quantity: number;
}

interface StoredItem {
  product: mongoose.Types.ObjectId;
  variant: string;
  quantity: number;
}

// Turns stored cart rows into display lines, dropping anything that has gone
// away and capping quantities at the stock that is actually available.
async function hydrate(items: StoredItem[]): Promise<CartLine[]> {
  if (items.length === 0) {
    return [];
  }

  const products = await getProductsByIds(items.map((item) => String(item.product)));
  const byId = new Map(products.map((product) => [String(product.id), product]));

  const lines: CartLine[] = [];
  for (const item of items) {
    const product = byId.get(String(item.product));
    if (!product || product.stock <= 0) {
      continue;
    }
    const variant = item.variant ?? "";
    lines.push({
      productId: String(product.id),
      slug: product.slug,
      name: product.name,
      price: unitPrice(product, variant),
      image: product.image,
      variant,
      quantity: Math.min(Math.max(1, item.quantity), product.stock),
      stock: product.stock,
    });
  }
  return lines;
}

function toStored(items: CartItemInput[]): StoredItem[] {
  return items
    .filter((item) => mongoose.isValidObjectId(item.productId))
    .map((item) => ({
      product: new mongoose.Types.ObjectId(item.productId),
      variant: item.variant ?? "",
      quantity: item.quantity,
    }));
}

export async function getCart(userId: string): Promise<CartLine[]> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(userId)) {
    return [];
  }
  const cart = await Cart.findOne({ user: userId }).lean<{ items?: RawCartItem[] } | null>();
  return cart ? hydrate((cart.items ?? []) as StoredItem[]) : [];
}

// Wholesale replace - used when a logged-in user edits the cart.
export async function saveCart(userId: string, items: CartItemInput[]): Promise<CartLine[]> {
  await connectToDatabase();
  const stored = toStored(items);
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: stored } },
    { upsert: true, new: true }
  );
  return hydrate(stored);
}

// Runs right after login: the guest's local lines are folded into whatever the
// account already had, adding quantities for the same product + variant.
export async function mergeGuestCart(
  userId: string,
  items: CartItemInput[]
): Promise<CartLine[]> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean<{ items?: RawCartItem[] } | null>();
  const merged = new Map<string, StoredItem>();

  const add = (product: string, variant: string, quantity: number) => {
    if (!mongoose.isValidObjectId(product)) {
      return;
    }
    const key = `${product}::${variant}`;
    const existing = merged.get(key);
    if (existing) {
      existing.quantity += quantity;
    } else {
      merged.set(key, {
        product: new mongoose.Types.ObjectId(product),
        variant,
        quantity,
      });
    }
  };

  for (const item of (cart?.items ?? []) as StoredItem[]) {
    add(String(item.product), item.variant ?? "", item.quantity);
  }
  for (const item of items) {
    add(item.productId, item.variant ?? "", item.quantity);
  }

  const stored = [...merged.values()];
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: stored } },
    { upsert: true, new: true }
  );
  return hydrate(stored);
}

export async function clearCart(userId: string): Promise<void> {
  await connectToDatabase();
  await Cart.updateOne({ user: userId }, { $set: { items: [] } });
}
