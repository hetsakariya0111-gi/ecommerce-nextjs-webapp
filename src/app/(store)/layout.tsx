import type { ReactNode } from "react";

// The shopper-facing group. Root layout already supplies the navbar and footer,
// so this only exists to keep the storefront routes together under one layout.
export default function StoreLayout({ children }: { children: ReactNode }) {
  return children;
}
