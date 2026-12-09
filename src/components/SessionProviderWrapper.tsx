"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";

// Auth.js keeps its client session here so the navbar can show the right
// controls without the root layout touching cookies (which would force every
// page to render dynamically).
export default function SessionProviderWrapper({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}