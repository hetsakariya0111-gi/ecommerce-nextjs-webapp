import { auth } from "@/auth";
import { getProductReviews, saveReview } from "@/lib/services/review.service";
import { reviewSchema } from "@/lib/validations/review.schema";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  try {
    const reviews = await getProductReviews(id);
    return Response.json(reviews, { status: 200 });
  } catch (error) {
    console.error("[api/products/:id/reviews] GET failed:", error);
    return Response.json({ error: "Unable to load reviews" }, { status: 500 });
  }
}

export async function POST(request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const result = await saveReview(session.user.id, id, parsed.data);
    if (!result.ok) {
      return Response.json(
        { error: "Only customers who received this item can review it" },
        { status: 403 }
      );
    }
    return Response.json(result.review, { status: 201 });
  } catch (error) {
    console.error("[api/products/:id/reviews] POST failed:", error);
    return Response.json({ error: "Unable to save review" }, { status: 500 });
  }
}
