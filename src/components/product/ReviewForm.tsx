"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { deleteReviewAction, saveReviewAction } from "@/actions/review.actions";

interface ReviewFormProps {
  productId: string;
  existing: { rating: number; comment: string } | null;
}

export default function ReviewForm({ productId, existing }: ReviewFormProps) {
  const router = useRouter();
  const [rating, setRating] = useState(existing?.rating ?? 5);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    startTransition(async () => {
      const result = await saveReviewAction(productId, { rating, comment });
      setMessage(result.message);
      if (result.success) {
        router.refresh();
      }
    });
  }

  function handleDelete() {
    setMessage("");
    startTransition(async () => {
      const result = await deleteReviewAction(productId);
      setMessage(result.message);
      if (result.success) {
        setRating(5);
        setComment("");
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-neutral-200 bg-white p-5">
      <h3 className="text-sm font-semibold text-neutral-900">
        {existing ? "Update your review" : "Write a review"}
      </h3>

      <div className="space-y-1">
        <label htmlFor="review-rating" className="text-xs font-medium uppercase tracking-wide text-neutral-500">
          Rating
        </label>
        <select
          id="review-rating"
          value={rating}
          onChange={(event) => setRating(Number(event.target.value))}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} star{value === 1 ? "" : "s"}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label htmlFor="review-comment" className="text-xs font-medium uppercase tracking-wide text-neutral-500">
          Review
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={4}
          placeholder="How was the product?"
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:bg-neutral-300"
        >
          {pending ? "Saving…" : existing ? "Update review" : "Submit review"}
        </button>
        {existing ? (
          <button
            type="button"
            disabled={pending}
            onClick={handleDelete}
            className="rounded-md border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
          >
            Delete review
          </button>
        ) : null}
        {message ? (
          <p role="alert" className="text-sm text-neutral-600">
            {message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
