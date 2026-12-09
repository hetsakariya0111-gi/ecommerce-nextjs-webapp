"use client";

import { useState, type ReactNode } from "react";

interface CollapsibleDetailsProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

export default function CollapsibleDetails({
  title,
  children,
  defaultOpen = false,
}: CollapsibleDetailsProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-neutral-200">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-left text-sm font-medium text-neutral-900"
      >
        {title}
        <span className="text-neutral-500">{open ? "−" : "+"}</span>
      </button>
      {open ? (
        <div className="pb-4 text-sm leading-relaxed text-neutral-600">{children}</div>
      ) : null}
    </div>
  );
}
