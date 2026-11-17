"use client";

import { MinusIcon, PlusIcon } from "../ui/Icons";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  size = "md",
  label = "Quantity",
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  label?: string;
}) {
  const h = size === "sm" ? "h-9" : "h-13";
  const w = size === "sm" ? "w-9" : "w-12";
  return (
    <div className={`inline-flex items-center border border-line-strong ${h}`} role="group" aria-label={label}>
      <button
        type="button"
        className={`flex h-full ${w} items-center justify-center transition-colors hover:bg-sand disabled:opacity-30`}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <MinusIcon size={14} />
      </button>
      <span className={`min-w-8 text-center text-sm tabular-nums`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={`flex h-full ${w} items-center justify-center transition-colors hover:bg-sand disabled:opacity-30`}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <PlusIcon size={14} />
      </button>
    </div>
  );
}
