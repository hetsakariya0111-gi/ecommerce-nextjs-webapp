import mongoose from "mongoose";

import { connectToDatabase } from "@/lib/mongodb";
import type { ReviewInput } from "@/lib/validations/review.schema";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Review from "@/models/Review";

export interface ReviewRecord {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface LeanReview {
  _id: unknown;
  product: unknown;
  user: unknown;
  rating: number;
  comment: string;
  createdAt?: Date;
}

function toReview(doc: LeanReview): ReviewRecord {
  return {
    id: String(doc._id),
    productId: String(doc.product),
    userId: String(doc.user),
    authorName: "",
    rating: doc.rating,
    comment: doc.comment,
    createdAt: (doc.createdAt ?? new Date()).toISOString(),
  };
}

export async function getProductReviews(productId: string): Promise<ReviewRecord[]> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(productId)) {
    return [];
  }

  const docs = await Review.find({ product: productId })
    .populate<{ user: { name?: string } }>("user", "name")
    .sort({ createdAt: -1 })
    .lean<LeanReview[]>();

  return docs.map((doc) => {
    const review = toReview(doc);
    review.authorName =
      doc.user && typeof doc.user === "object"
        ? ((doc.user as { name?: string }).name ?? "Customer")
        : "Customer";
    return review;
  });
}

export async function getUserReview(
  userId: string,
  productId: string
): Promise<ReviewRecord | null> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(productId) || !mongoose.isValidObjectId(userId)) {
    return null;
  }
  const doc = await Review.findOne({ product: productId, user: userId }).lean<LeanReview | null>();
  return doc ? toReview(doc) : null;
}

// A review is only allowed once a delivered order actually contains the product.
export async function hasPurchased(userId: string, productId: string): Promise<boolean> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(productId) || !mongoose.isValidObjectId(userId)) {
    return false;
  }
  const order = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });
  return Boolean(order);
}

export type ReviewResult =
  | { ok: true; review: ReviewRecord }
  | { ok: false; reason: "not-purchased" };

// Creating and editing share one path - the unique { product, user } index keeps
// a customer to a single review per product.
export async function saveReview(
  userId: string,
  productId: string,
  input: ReviewInput
): Promise<ReviewResult> {
  await connectToDatabase();

  if (!(await hasPurchased(userId, productId))) {
    return { ok: false, reason: "not-purchased" };
  }

  const doc = await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { $set: { rating: input.rating, comment: input.comment } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean<LeanReview>();

  await recalculateProductRating(productId);

  return { ok: true, review: toReview(doc) };
}

export async function deleteReview(userId: string, productId: string): Promise<boolean> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(productId) || !mongoose.isValidObjectId(userId)) {
    return false;
  }
  const removed = await Review.findOneAndDelete({ product: productId, user: userId });
  if (!removed) {
    return false;
  }
  await recalculateProductRating(productId);
  return true;
}

// Keeps the denormalised rating on the product in step with its reviews.
export async function recalculateProductRating(productId: string): Promise<void> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(productId)) {
    return;
  }

  const [row] = await Review.aggregate<{ average: number; count: number }>([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    { $group: { _id: "$product", average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  await Product.updateOne(
    { _id: productId },
    {
      $set: {
        rating: row ? Math.round(row.average * 10) / 10 : 0,
        numReviews: row?.count ?? 0,
      },
    }
  );
}
