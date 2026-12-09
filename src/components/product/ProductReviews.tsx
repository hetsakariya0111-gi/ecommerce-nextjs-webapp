import Link from "next/link";

import ReviewForm from "@/components/product/ReviewForm";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getProductReviews, getUserReview, hasPurchased } from "@/lib/services/review.service";

// Streamed in behind Suspense - it reads the session, so it never blocks the
// rest of the product page.
export default async function ProductReviews({ productId }: { productId: string }) {
  const [reviews, user] = await Promise.all([getProductReviews(productId), getCurrentUser()]);

  let myReview: { rating: number; comment: string } | null = null;
  let canReview = false;
  if (user) {
    const [review, purchased] = await Promise.all([
      getUserReview(user.id, productId),
      hasPurchased(user.id, productId),
    ]);
    canReview = purchased;
    myReview = review ? { rating: review.rating, comment: review.comment } : null;
  }

  return (
    <section className="space-y-6">
      <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
        Reviews ({reviews.length})
      </h2>

      {!user ? (
        <p className="rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-600">
          <Link href="/login" className="font-medium text-neutral-900 hover:underline">
            Sign in
          </Link>{" "}
          to write a review.
        </p>
      ) : canReview ? (
        <ReviewForm productId={productId} existing={myReview} />
      ) : (
        <p className="rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-600">
          Reviews are open to customers who have received this item.
        </p>
      )}

      {reviews.length === 0 ? (
        <p className="text-sm text-neutral-500">No reviews yet.</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-lg border border-neutral-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-neutral-900">{review.authorName}</p>
                <p className="text-sm text-neutral-500">{review.rating} ★</p>
              </div>
              <p className="mt-2 text-sm text-neutral-600">{review.comment}</p>
              <p className="mt-2 text-xs text-neutral-400">
                {new Date(review.createdAt).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
