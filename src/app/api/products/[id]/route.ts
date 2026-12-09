import { auth } from "@/auth";
import {
  deleteProduct,
  getProductById,
  replaceProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { createProductSchema, patchProductSchema } from "@/lib/validations/product.schema";

type RouteContext = { params: Promise<{ id: string }> };

async function adminGuard(): Promise<Response | null> {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }
  if (session.user.role !== "ADMIN") {
    return Response.json({ error: "Admin access required" }, { status: 403 });
  }
  return null;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const product = await getProductById(id);
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    return Response.json(product, { status: 200 });
  } catch (error) {
    console.error("[api/products/:id] GET failed:", error);
    return Response.json({ error: "Unable to load product" }, { status: 500 });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  const denied = await adminGuard();
  if (denied) {
    return denied;
  }

  const { id } = await context.params;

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
    const product = await replaceProduct(id, parsed.data);
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    return Response.json(product, { status: 200 });
  } catch (error) {
    console.error("[api/products/:id] PUT failed:", error);
    return Response.json({ error: "Unable to replace product" }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const denied = await adminGuard();
  if (denied) {
    return denied;
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  const parsed = patchProductSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const product = await updateProduct(id, parsed.data);
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    return Response.json(product, { status: 200 });
  } catch (error) {
    console.error("[api/products/:id] PATCH failed:", error);
    return Response.json({ error: "Unable to update product" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const denied = await adminGuard();
  if (denied) {
    return denied;
  }

  const { id } = await context.params;

  try {
    const deleted = await deleteProduct(id);
    if (!deleted) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("[api/products/:id] DELETE failed:", error);
    return Response.json({ error: "Unable to delete product" }, { status: 500 });
  }
}