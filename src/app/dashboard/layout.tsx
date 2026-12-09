import type { ReactNode } from "react";

import { requirePageUser } from "@/lib/auth-helpers";

// The signed-in home for a customer. Guests are bounced to login and sent
// straight back here once they are through.
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  await requirePageUser("/dashboard");
  return <div className="space-y-6">{children}</div>;
}
