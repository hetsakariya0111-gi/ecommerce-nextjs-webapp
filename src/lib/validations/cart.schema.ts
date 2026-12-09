import { z } from "zod";

export const cartItemInputSchema = z.object({
  productId: z.string().min(1),
  variant: z.string().trim().optional().default(""),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const cartSyncSchema = z.object({
  items: z.array(cartItemInputSchema),
});

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type CartSyncInput = z.infer<typeof cartSyncSchema>;
