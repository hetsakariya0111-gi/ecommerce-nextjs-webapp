import { registerUser } from "@/lib/services/user.service";
import { registerSchema } from "@/lib/validations/auth.schema";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const result = await registerUser(parsed.data);
    if (!result.ok) {
      return Response.json({ error: "That email is already registered" }, { status: 409 });
    }
    return Response.json({ user: result.user }, { status: 201 });
  } catch (error) {
    console.error("[api/register] POST failed:", error);
    return Response.json({ error: "Unable to create account" }, { status: 500 });
  }
}