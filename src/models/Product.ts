import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const variantSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    priceModifier: { type: Number, default: 0 },
    stock: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, trim: true, index: true },
    description: { type: String, trim: true, default: "" },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    category: { type: String, trim: true, default: "", index: true },
    subCategory: { type: String, trim: true, default: "" },
    brand: { type: String, trim: true, default: "" },
    images: { type: [String], default: [] },
    // Denormalised thumbnail (images[0]) so cards do not need the whole gallery.
    image: { type: String, trim: true, default: "" },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    variants: { type: [variantSchema], default: [] },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, subCategory: 1 });

export type ProductDocument = InferSchemaType<typeof productSchema>;

const Product: Model<ProductDocument> =
  models.Product || model<ProductDocument>("Product", productSchema);

export default Product;
