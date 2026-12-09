"use client";

import type { ProductVariant } from "@/types/product";
import { cn } from "@/lib/utils";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedId: string;
  onChange: (id: string) => void;
}

export default function VariantSelector({ variants, selectedId, onChange }: VariantSelectorProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral-900">Options</p>
      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => (
          <button
            key={variant.id}
            type="button"
            onClick={() => onChange(variant.id)}
            className={cn(
              "rounded-md border px-3 py-2 text-sm transition-colors",
              variant.id === selectedId
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-neutral-300 text-neutral-700 hover:border-neutral-400"
            )}
          >
            {variant.name}
          </button>
        ))}
      </div>
    </div>
  );
}
