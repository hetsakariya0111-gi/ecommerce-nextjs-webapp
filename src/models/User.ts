import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Google users have no password, so it stays optional and out of queries.
    password: { type: String, select: false },
    image: { type: String, default: "" },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
  },
  { timestamps: true }
);

export type UserDocument = InferSchemaType<typeof userSchema>;

const User: Model<UserDocument> = models.User || model<UserDocument>("User", userSchema);

export default User;
