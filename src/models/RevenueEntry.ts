import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

// A tiny ledger: every delivered order adds a SALE row, every return adds a
// REFUND row. Dashboard revenue is a sum over these rows, never a guess.
const revenueEntrySchema = new Schema(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    // Positive for sales, negative for refunds.
    amount: { type: Number, required: true },
  },
  { timestamps: true }
);

revenueEntrySchema.index({ createdAt: 1 });

export type RevenueEntryDocument = InferSchemaType<typeof revenueEntrySchema>;

const RevenueEntry: Model<RevenueEntryDocument> =
  models.RevenueEntry || model<RevenueEntryDocument>("RevenueEntry", revenueEntrySchema);

export default RevenueEntry;
