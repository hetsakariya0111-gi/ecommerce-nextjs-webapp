import type { NextRequest } from "next/server";

import { auth } from "@/auth";
import { createProduct, getProducts } from "@/lib/services/product.service";
import { createProductSchema } from "@/lib/validations/product.schema";
import type { ProductSort } from "@/types/product";

const SORTS: ProductSort[] = ["featured", "price-asc", "price-desc", "rating", "newest"];

function numberParam(value: string | null): number | undefined {
  if (value === null || value === "") {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const sort = params.get("sort");

  try {
    const page = await getProducts({
      search: params.get("search") ?? undefined,
      category: params.get("category") ?? undefined,
      subCategory: params.get("subCategory") ?? undefined,
      brand: params.get("brand") ?? undefined,
      minPrice: numberParam(params.get("minPrice")),
      maxPrice: numberParam(params.get("maxPrice")),
      sort: SORTS.includes(sort as ProductSort) ? (sort as ProductSort) : undefined,
      page: numberParam(params.get("page")),
      pageSize: numberParam(params.get("pageSize")),
    });
    return Response.json(page, { status: 200 });
  } catch (error) {
    console.error("[api/products] GET failed:", error);
    return Response.json({ error: "Unable to load products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }
  if (session.user.role !== "ADMIN") {
    return Response.json({ error: "Admin access required" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const product = await createProduct(parsed.data);
    return Response.json(product, { status: 201 });
  } catch (error) {
    console.error("[api/products] POST failed:", error);
    return Response.json({ error: "Unable to create product" }, { status: 500 });
  }
}
