"use client";

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export default function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
}: QuantitySelectorProps) {
  function clamp(next: number) {
    onChange(Math.min(max, Math.max(min, next)));
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-neutral-900">Quantity</p>
      <div className="inline-flex items-center rounded-md border border-neutral-300">
        <button
          type="button"
          onClick={() => clamp(value - 1)}
          aria-label="Decrease quantity"
          className="h-9 w-9 text-lg leading-none text-neutral-700 transition-colors hover:bg-neutral-100"
        >
          −
        </button>
        <span className="w-10 text-center text-sm tabular-nums text-neutral-900">{value}</span>
        <button
          type="button"
          onClick={() => clamp(value + 1)}
          aria-label="Increase quantity"
          className="h-9 w-9 text-lg leading-none text-neutral-700 transition-colors hover:bg-neutral-100"
        >
          +
        </button>
      </div>
    </div>
  );
}
