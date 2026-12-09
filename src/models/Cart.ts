import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const cartItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variant: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1, default: 1 },
  },
  { _id: false }
);

const cartSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true }
);

export type CartDocument = InferSchemaType<typeof cartSchema>;

const Cart: Model<CartDocument> = models.Cart || model<CartDocument>("Cart", cartSchema);

export default Cart;
