import { z } from "zod";

import { ORDER_STATUSES } from "@/lib/order-status";
import { RETURN_WINDOW_DAYS } from "@/lib/constants";

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{7,15}$/, "Enter a valid phone number"),
  addressLine: z.string().trim().min(5, "Address is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{4,10}$/, "Enter a valid pincode"),
});

export const placeOrderSchema = z.object({
  shippingAddress: shippingAddressSchema,
});

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1, "An order is required"),
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(500, "Keep the note under 500 characters").optional(),
});

export const RETURN_WINDOW_MS = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
