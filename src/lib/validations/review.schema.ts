import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Pick a rating").max(5),
  comment: z
    .string()
    .trim()
    .min(5, "Please write at least a few words")
    .max(1000, "Keep the review under 1000 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
