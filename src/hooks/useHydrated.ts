"use client";

import { useEffect, useState } from "react";

/**
 * Returns false on the server and on the very first client render, then true
 * once effects have run. Client components that read persisted state use this
 * to render a stable placeholder first and avoid hydration mismatches - without
 * needing a store Provider.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return hydrated;
}
