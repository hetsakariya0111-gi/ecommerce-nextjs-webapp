import { z } from "zod";

export const variantSchema = z.object({
  id: z.string().trim().min(1, "Variant id is required"),
  name: z.string().trim().min(1, "Variant name is required"),
  priceModifier: z.number().optional(),
  stock: z.number().int().min(0).optional(),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  slug: z.string().trim().min(1).optional(),
  description: z.string().trim().optional(),
  price: z.number().min(0, "Price cannot be negative"),
  stock: z.number().int().min(0, "Stock cannot be negative").optional(),
  category: z.string().trim().optional(),
  subCategory: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  images: z.array(z.string().trim()).optional(),
  image: z.string().trim().optional(),
  rating: z.number().min(0).max(5).optional(),
  numReviews: z.number().int().min(0).optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  variants: z.array(variantSchema).optional(),
});

// A PUT replaces the whole resource, so the same required fields apply.
export const updateProductSchema = createProductSchema;

// A PATCH only touches the fields that were sent.
export const patchProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type PatchProductInput = z.infer<typeof patchProductSchema>;
