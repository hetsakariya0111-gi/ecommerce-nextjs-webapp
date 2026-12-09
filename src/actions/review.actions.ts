"use server";

import { revalidatePath } from "next/cache";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth-helpers";
import { deleteReview, saveReview } from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review.schema";

export async function saveReviewAction(productId: string, input: unknown): Promise<ActionResult> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return actionFail("Please sign in to review this product.");
  }

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail("Please check your review.", parsed.error.flatten().fieldErrors);
  }

  try {
    const result = await saveReview(user.id, productId, parsed.data);
    if (!result.ok) {
      return actionFail("Only customers who have received this item can review it.");
    }
  } catch (error) {
    console.error("[review.actions] save failed:", error);
    return actionFail("Could not save your review.");
  }

  // Dynamic route pattern - refreshes every product page that shows reviews.
  revalidatePath("/products/[slug]", "page");
  return actionOk("Thanks for the review.");
}

export async function deleteReviewAction(productId: string): Promise<ActionResult> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return actionFail("Please sign in first.");
  }

  try {
    const removed = await deleteReview(user.id, productId);
    if (!removed) {
      return actionFail("You have no review on this product.");
    }
  } catch (error) {
    console.error("[review.actions] delete failed:", error);
    return actionFail("Could not remove your review.");
  }

  revalidatePath("/products/[slug]", "page");
  return actionOk("Review removed.");
}
