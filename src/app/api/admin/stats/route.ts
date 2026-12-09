import { auth } from "@/auth";
import { getDashboardStats } from "@/lib/services/stats.service";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }
  if (session.user.role !== "ADMIN") {
    return Response.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const stats = await getDashboardStats();
    return Response.json(stats, { status: 200 });
  } catch (error) {
    console.error("[api/admin/stats] GET failed:", error);
    return Response.json({ error: "Unable to load stats" }, { status: 500 });
  }
}
