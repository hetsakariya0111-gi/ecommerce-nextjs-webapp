import fs from "node:fs";
import path from "node:path";

import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import productSeed from "../src/data/products.json";
import Product from "../src/models/Product";
import User from "../src/models/User";

interface SeedVariant {
  id: string;
  name: string;
  priceModifier?: number;
  stock?: number;
}

interface SeedProduct {
  name: string;
  slug: string;
  description?: string;
  price: number;
  stock?: number;
  category?: string;
  subcategory?: string;
  brand?: string;
  image?: string;
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isActive?: boolean;
  variants?: SeedVariant[];
}

const ADMIN_EMAIL = "admin@example.com";
const ADMIN_PASSWORD = "admin123";

// tsx does not read .env files on its own, so the values are loaded by hand to
// keep the script dependency free.
function loadEnv(file: string): void {
  if (!fs.existsSync(file)) {
    return;
  }
  for (const rawLine of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }
    const separator = line.indexOf("=");
    if (separator === -1) {
      continue;
    }
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

// The dataset uses the source field names (subcategory, reviewCount); the model
// stores them as subCategory and numReviews.
function toProductDoc(item: SeedProduct) {
  return {
    name: item.name,
    slug: item.slug,
    description: item.description ?? "",
    price: item.price,
    stock: item.stock ?? 0,
    category: item.category ?? "",
    subCategory: item.subcategory ?? "",
    brand: item.brand ?? "",
    image: item.image ?? "",
    images: item.image ? [item.image] : [],
    rating: item.rating ?? 0,
    numReviews: item.reviewCount ?? 0,
    isFeatured: item.isFeatured ?? false,
    isActive: item.isActive ?? true,
    variants: item.variants ?? [],
  };
}

async function seedProducts(): Promise<number> {
  const items = productSeed as unknown as SeedProduct[];
  for (const item of items) {
    await Product.updateOne({ slug: item.slug }, { $set: toProductDoc(item) }, { upsert: true });
  }
  return items.length;
}

async function seedAdmin(): Promise<string> {
  const existing = await User.findOne({ email: ADMIN_EMAIL });
  if (existing) {
    if (existing.role !== "ADMIN") {
      existing.role = "ADMIN";
      await existing.save();
      return `Promoted ${ADMIN_EMAIL} to ADMIN.`;
    }
    return `Admin ${ADMIN_EMAIL} already exists.`;
  }

  const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await User.create({ name: "Store Admin", email: ADMIN_EMAIL, password, role: "ADMIN" });
  return `Created admin ${ADMIN_EMAIL} (password: ${ADMIN_PASSWORD}).`;
}

async function main(): Promise<void> {
  loadEnv(path.join(process.cwd(), ".env.local"));

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Add it to .env.local before seeding.");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");

  const count = await seedProducts();
  console.log(`Upserted ${count} products.`);

  console.log(await seedAdmin());

  await mongoose.disconnect();
  console.log("Seed complete.");
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
