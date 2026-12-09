"use server";

import { revalidatePath } from "next/cache";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { requireAdmin } from "@/lib/auth-helpers";
import { createProduct, deleteProduct, updateProduct } from "@/lib/services/product.service";
import { createProductSchema, patchProductSchema } from "@/lib/validations/product.schema";

export async function createProductAction(input: unknown): Promise<ActionResult> {
  try {
    await requireAdmin();
  } catch {
    return actionFail("Admin access required.");
  }

  const parsed = createProductSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail("Please fix the highlighted fields.", parsed.error.flatten().fieldErrors);
  }

  try {
    await createProduct(parsed.data);
  } catch (error) {
    console.error("[product.actions] create failed:", error);
    return actionFail("Could not save the product.");
  }

  revalidatePath("/");
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/categories/[...slug]", "page");
  return actionOk(`Added "${parsed.data.name}".`);
}

export async function updateProductAction(id: string, input: unknown): Promise<ActionResult> {
  try {
    await requireAdmin();
  } catch {
    return actionFail("Admin access required.");
  }

  const parsed = patchProductSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail("Please fix the highlighted fields.", parsed.error.flatten().fieldErrors);
  }

  try {
    const product = await updateProduct(id, parsed.data);
    if (!product) {
      return actionFail("That product no longer exists.");
    }
    revalidatePath("/");
    revalidatePath("/admin/products");
    revalidatePath("/products");
    revalidatePath(`/products/${product.slug || id}`);
    revalidatePath("/categories");
    revalidatePath("/categories/[...slug]", "page");
  } catch (error) {
    console.error("[product.actions] update failed:", error);
    return actionFail("Could not update the product.");
  }

  return actionOk("Product updated.");
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
  } catch {
    return actionFail("Admin access required.");
  }

  try {
    const result = await deleteProduct(id);
    if (!result) {
      return actionFail("That product no longer exists.");
    }
    revalidatePath("/admin/products");
    revalidatePath("/products");
    return actionOk(
      result === "archived"
        ? "Product archived - it appears on existing orders, so it was hidden instead of removed."
        : "Product deleted."
    );
  } catch (error) {
    console.error("[product.actions] delete failed:", error);
    return actionFail("Could not delete the product.");
  }
}
