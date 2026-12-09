import bcrypt from "bcryptjs";

import { connectToDatabase } from "@/lib/mongodb";
import type { RegisterInput } from "@/lib/validations/auth.schema";
import User from "@/models/User";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  image: string;
  role: "USER" | "ADMIN";
}

export type RegisterResult =
  | { ok: true; user: PublicUser }
  | { ok: false; reason: "email-taken" };

function toPublicUser(user: {
  _id: unknown;
  name: string;
  email: string;
  image?: string;
  role?: "USER" | "ADMIN";
}): PublicUser {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    image: user.image ?? "",
    role: user.role ?? "USER",
  };
}

export async function registerUser(input: RegisterInput): Promise<RegisterResult> {
  await connectToDatabase();

  const email = input.email.toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    return { ok: false, reason: "email-taken" };
  }

  const password = await bcrypt.hash(input.password, 10);
  const user = await User.create({ name: input.name, email, password });

  return { ok: true, user: toPublicUser(user) };
}

// Reads the hashed password explicitly - the field is hidden from normal queries.
export async function findUserForLogin(email: string) {
  await connectToDatabase();
  return User.findOne({ email: email.toLowerCase() }).select("+password");
}

export async function getPublicUserById(id: string): Promise<PublicUser | null> {
  await connectToDatabase();
  const user = await User.findById(id)
    .select("name email image role")
    .lean<{ _id: unknown; name: string; email: string; image?: string; role?: "USER" | "ADMIN" } | null>();
  return user ? toPublicUser(user) : null;
}

export async function updateProfile(
  id: string,
  input: { name: string; image?: string }
): Promise<PublicUser | null> {
  await connectToDatabase();
  const user = await User.findByIdAndUpdate(
    id,
    { $set: { name: input.name, image: input.image ?? "" } },
    { new: true, runValidators: true }
  )
    .select("name email image role")
    .lean<{ _id: unknown; name: string; email: string; image?: string; role?: "USER" | "ADMIN" } | null>();
  return user ? toPublicUser(user) : null;
}
