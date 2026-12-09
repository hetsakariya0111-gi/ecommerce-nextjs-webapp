import { auth } from "@/auth";
import { clearCart, getCart, saveCart } from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/cart.schema";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const items = await getCart(session.user.id);
    return Response.json({ items }, { status: 200 });
  } catch (error) {
    console.error("[api/cart] GET failed:", error);
    return Response.json({ error: "Unable to load cart" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  const parsed = cartSyncSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const items = await saveCart(session.user.id, parsed.data.items);
    return Response.json({ items }, { status: 200 });
  } catch (error) {
    console.error("[api/cart] PUT failed:", error);
    return Response.json({ error: "Unable to save cart" }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    await clearCart(session.user.id);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("[api/cart] DELETE failed:", error);
    return Response.json({ error: "Unable to clear cart" }, { status: 500 });
  }
}
