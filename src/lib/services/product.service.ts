import mongoose from "mongoose";

import productSeed from "@/data/products.json";
import { connectToDatabase } from "@/lib/mongodb";
import { escapeRegExp, slugify } from "@/lib/utils";
import type { CreateProductInput, PatchProductInput } from "@/lib/validations/product.schema";
import Order from "@/models/Order";
import Product from "@/models/Product";
import type {
  PaginatedProducts,
  Product as ProductType,
  ProductFilters,
  ProductSort,
  ProductVariant,
} from "@/types/product";

export const DEFAULT_PAGE_SIZE = 9;

interface LeanVariant {
  id: string;
  name: string;
  priceModifier?: number;
  stock?: number;
}

interface LeanProduct {
  _id: unknown;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  stock?: number;
  category?: string;
  subCategory?: string;
  brand?: string;
  images?: string[];
  image?: string;
  rating?: number;
  numReviews?: number;
  isFeatured?: boolean;
  isActive?: boolean;
  variants?: LeanVariant[];
  createdAt?: Date;
}

export interface ProductFacets {
  categories: Array<{ name: string; subCategories: string[] }>;
  brands: string[];
}

function toProduct(doc: LeanProduct): ProductType {
  const id = String(doc._id);
  const images = (doc.images ?? []).filter(Boolean);
  const variants: ProductVariant[] = (doc.variants ?? []).map((variant) => ({
    id: variant.id,
    name: variant.name,
    priceModifier: variant.priceModifier ?? 0,
    stock: variant.stock ?? 0,
  }));

  return {
    id,
    _id: id,
    name: doc.name,
    slug: doc.slug ?? "",
    description: doc.description ?? "",
    price: doc.price,
    stock: doc.stock ?? 0,
    category: doc.category ?? "",
    subCategory: doc.subCategory ?? "",
    brand: doc.brand ?? "",
    images,
    image: doc.image || images[0] || "",
    rating: doc.rating ?? 0,
    numReviews: doc.numReviews ?? 0,
    isFeatured: doc.isFeatured ?? false,
    isActive: doc.isActive ?? true,
    variants,
    createdAt: (doc.createdAt ?? new Date()).toISOString(),
  };
}

// A variant may shift the price up or down from the base price.
export function unitPrice(
  product: Pick<ProductType, "price" | "variants">,
  variantId?: string
): number {
  if (!variantId) {
    return product.price;
  }
  const variant = (product.variants ?? []).find((entry) => entry.id === variantId);
  return product.price + (variant?.priceModifier ?? 0);
}

function sortSpec(sort?: ProductSort): Record<string, 1 | -1> {
  switch (sort) {
    case "price-asc":
      return { price: 1 };
    case "price-desc":
      return { price: -1 };
    case "rating":
      return { rating: -1, numReviews: -1 };
    case "newest":
      return { createdAt: -1 };
    default:
      return { isFeatured: -1, createdAt: -1 };
  }
}

function buildQuery(filters: ProductFilters): Record<string, unknown> {
  const query: Record<string, unknown> = { isActive: true };

  if (filters.category) {
    query.category = new RegExp(`^${escapeRegExp(filters.category)}$`, "i");
  }
  if (filters.subCategory) {
    query.subCategory = new RegExp(`^${escapeRegExp(filters.subCategory)}$`, "i");
  }
  if (filters.brand) {
    query.brand = new RegExp(`^${escapeRegExp(filters.brand)}$`, "i");
  }
  if (filters.search) {
    const pattern = new RegExp(escapeRegExp(filters.search), "i");
    query.$or = [{ name: pattern }, { brand: pattern }, { description: pattern }];
  }

  const price: Record<string, number> = {};
  if (filters.minPrice !== undefined) {
    price.$gte = filters.minPrice;
  }
  if (filters.maxPrice !== undefined) {
    price.$lte = filters.maxPrice;
  }
  if (Object.keys(price).length > 0) {
    query.price = price;
  }

  return query;
}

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

let seedOnce: Promise<void> | null = null;

const LEGACY_PLACEHOLDER_IMAGE_RE = /^https:\/\/(?:picsum\.photos|coresg-normal\.trae\.ai)\//;

// A fresh database should still show a catalogue, so the bundled dataset is
// loaded the first time the collection is found empty. Also migrates legacy
// placeholder URLs on seeded products to their bundled local assets once per
// process so existing databases pick up name-matched product images.
function ensureSeeded(): Promise<void> {
  if (!seedOnce) {
    seedOnce = (async () => {
      await connectToDatabase();
      const items = productSeed as unknown as SeedProduct[];
      const existing = await Product.estimatedDocumentCount();
      if (existing > 0) {
        const ops = items
          .filter((item) => item.image)
          .map((item) => ({
            updateOne: {
              filter: {
                slug: item.slug,
                $or: [{ image: "" }, { image: { $regex: LEGACY_PLACEHOLDER_IMAGE_RE } }],
              },
              update: {
                $set: {
                  image: item.image!,
                  images: [item.image!],
                },
              },
            },
          }));
        if (ops.length > 0) {
          await Product.bulkWrite(ops, { ordered: false });
        }
        return;
      }
      await Product.insertMany(
        items.map((item) => ({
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
        }))
      );
    })().catch((error) => {
      seedOnce = null;
      throw error;
    });
  }
  return seedOnce;
}

export async function getProducts(filters: ProductFilters = {}): Promise<PaginatedProducts> {
  await ensureSeeded();
  await connectToDatabase();

  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const query = buildQuery(filters);

  const [docs, total] = await Promise.all([
    Product.find(query)
      .sort(sortSpec(filters.sort))
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean<LeanProduct[]>(),
    Product.countDocuments(query),
  ]);

  return {
    products: docs.map(toProduct),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export interface AdminProductQuery {
  search?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}

// Admin listing keeps switched-off products visible so staff can bring them back.
export async function getAdminProducts({
  search,
  category,
  page = 1,
  pageSize = 20,
}: AdminProductQuery = {}): Promise<PaginatedProducts> {
  await ensureSeeded();
  await connectToDatabase();

  const query: Record<string, unknown> = {};
  if (category?.trim()) {
    query.category = new RegExp(`^${escapeRegExp(category.trim())}$`, "i");
  }
  if (search?.trim()) {
    const pattern = new RegExp(escapeRegExp(search.trim()), "i");
    query.$or = [{ name: pattern }, { brand: pattern }, { category: pattern }];
  }

  const currentPage = Math.max(1, page);
  const [docs, total] = await Promise.all([
    Product.find(query)
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize)
      .lean<LeanProduct[]>(),
    Product.countDocuments(query),
  ]);

  return {
    products: docs.map(toProduct),
    total,
    page: currentPage,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

// Used by the cart and order services to price and cap quantities against
// the current catalogue.
export async function getProductsByIds(ids: string[]): Promise<ProductType[]> {
  await ensureSeeded();
  await connectToDatabase();
  const valid = ids.filter((id) => mongoose.isValidObjectId(id));
  if (valid.length === 0) {
    return [];
  }
  const docs = await Product.find({ _id: { $in: valid }, isActive: true }).lean<LeanProduct[]>();
  return docs.map(toProduct);
}

export async function getFeaturedProducts(limit = 4): Promise<ProductType[]> {
  await ensureSeeded();
  await connectToDatabase();
  const docs = await Product.find({ isActive: true, isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean<LeanProduct[]>();
  return docs.map(toProduct);
}

export async function getNewArrivals(limit = 4): Promise<ProductType[]> {
  await ensureSeeded();
  await connectToDatabase();
  const docs = await Product.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean<LeanProduct[]>();
  return docs.map(toProduct);
}

// Accepts either a Mongo id or a slug so links keep working after renames.
export async function getProductById(id: string): Promise<ProductType | null> {
  await ensureSeeded();
  await connectToDatabase();
  const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
  const doc = await Product.findOne(query).lean<LeanProduct | null>();
  return doc ? toProduct(doc) : null;
}

export async function getRelatedProducts(product: ProductType, limit = 4): Promise<ProductType[]> {
  await ensureSeeded();
  await connectToDatabase();

  const or: Record<string, unknown>[] = [{ category: product.category }];
  if (product.subCategory) {
    or.push({ subCategory: product.subCategory });
  }

  const match: Record<string, unknown> = { isActive: true, $or: or };
  if (mongoose.isValidObjectId(product.id)) {
    match._id = { $ne: new mongoose.Types.ObjectId(String(product.id)) };
  }

  const docs = await Product.find(match).sort({ rating: -1 }).limit(limit).lean<LeanProduct[]>();
  return docs.map(toProduct);
}

export async function getProductFacets(): Promise<ProductFacets> {
  await ensureSeeded();
  await connectToDatabase();

  const [rows, brands] = await Promise.all([
    Product.aggregate<{ _id: { category: string; subCategory: string } }>([
      { $match: { isActive: true } },
      { $group: { _id: { category: "$category", subCategory: "$subCategory" } } },
      { $sort: { "_id.category": 1, "_id.subCategory": 1 } },
    ]),
    Product.distinct("brand", { isActive: true }),
  ]);

  const byCategory = new Map<string, Set<string>>();
  for (const row of rows) {
    const category = row._id.category || "Other";
    const subs = byCategory.get(category) ?? new Set<string>();
    if (row._id.subCategory) {
      subs.add(row._id.subCategory);
    }
    byCategory.set(category, subs);
  }

  return {
    categories: [...byCategory.entries()].map(([name, subs]) => ({
      name,
      subCategories: [...subs].sort(),
    })),
    brands: (brands as string[]).filter(Boolean).sort(),
  };
}

export async function getProductIds(): Promise<string[]> {
  try {
    await ensureSeeded();
    await connectToDatabase();
    const docs = await Product.find({ isActive: true })
      .select("_id")
      .lean<Array<{ _id: unknown }>>();
    return docs.map((doc) => String(doc._id));
  } catch (error) {
    // A cold build without a reachable database should still succeed.
    console.error("[product.service] getProductIds failed:", error);
    return [];
  }
}

export async function createProduct(input: CreateProductInput): Promise<ProductType> {
  await connectToDatabase();
  const doc = await Product.create({
    ...input,
    slug: input.slug ?? slugify(input.name),
    images: input.images ?? (input.image ? [input.image] : []),
  });
  return toProduct(doc.toObject() as unknown as LeanProduct);
}

export async function replaceProduct(
  id: string,
  input: CreateProductInput
): Promise<ProductType | null> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }
  const doc = await Product.findByIdAndUpdate(
    id,
    {
      ...input,
      slug: input.slug ?? slugify(input.name),
      images: input.images ?? (input.image ? [input.image] : []),
    },
    { new: true, overwrite: true, runValidators: true }
  ).lean<LeanProduct | null>();
  return doc ? toProduct(doc) : null;
}

export async function updateProduct(
  id: string,
  input: PatchProductInput
): Promise<ProductType | null> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  const patch: Record<string, unknown> = { ...input };
  if (input.name && !input.slug) {
    patch.slug = slugify(input.name);
  }
  if (!patch.images && input.image) {
    patch.images = [input.image];
  }

  const doc = await Product.findByIdAndUpdate(
    id,
    { $set: patch },
    { new: true, runValidators: true }
  ).lean<LeanProduct | null>();
  return doc ? toProduct(doc) : null;
}

export type DeleteProductResult = "deleted" | "archived" | null;

// Products that already appear on an order are archived instead of removed so
// order history keeps pointing at something real.
export async function deleteProduct(id: string): Promise<DeleteProductResult> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  const usedOnOrder = await Order.exists({ "items.product": id });
  if (usedOnOrder) {
    const archived = await Product.findByIdAndUpdate(id, { $set: { isActive: false } });
    return archived ? "archived" : null;
  }

  const removed = await Product.findByIdAndDelete(id);
  return removed ? "deleted" : null;
}

export async function adjustStock(productId: string, delta: number): Promise<void> {
  await connectToDatabase();
  if (!mongoose.isValidObjectId(productId)) {
    return;
  }
  await Product.updateOne({ _id: productId }, { $inc: { stock: delta } });
}
