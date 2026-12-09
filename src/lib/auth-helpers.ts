import { redirect } from "next/navigation";
import type { Session } from "next-auth";

import { auth } from "@/auth";

export type SessionUser = Session["user"];

// Thrown by requireUser/requireAdmin so Server Actions can turn it into a
// structured result instead of leaking a stack trace to the client.
export class AuthError extends Error {
  readonly code: "UNAUTHENTICATED" | "FORBIDDEN";

  constructor(code: "UNAUTHENTICATED" | "FORBIDDEN") {
    super(code === "UNAUTHENTICATED" ? "You must be signed in" : "Admin access required");
    this.name = "AuthError";
    this.code = code;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  return session?.user ?? null;
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("UNAUTHENTICATED");
  }
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    throw new AuthError("FORBIDDEN");
  }
  return user;
}

// For layouts and pages: bounce guests to the login page and remember where
// they were headed so we can return them after signing in.
export async function requirePageUser(currentPath: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(currentPath)}`);
  }
  return user;
}
