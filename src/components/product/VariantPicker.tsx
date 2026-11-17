"use client";

import { motion } from "motion/react";
import { useNow } from "@/lib/hooks";
import { formatPrice } from "@/lib/commerce";
import { getPrice } from "@/lib/promotions";
import type { Product } from "@/lib/types";
import { EASE } from "../ui/Motion";

/** Size / format selector. Sold-out sizes stay visible but cannot be chosen. */
export function VariantPicker({
  product,
  value,
  onChange,
  className = "",
  layoutKey = "pdp",
}: {
  product: Product;
  value: string;
  onChange: (id: string) => void;
  className?: string;
  layoutKey?: string;
}) {
  const now = useNow();
  const current = product.variants.find((v) => v.id === value) ?? product.variants[0];
  if (product.variants.length === 1) {
    return (
      <p className={`text-sm text-taupe ${className}`}>
        <span className="eyebrow mr-2 text-taupe">Size</span>
        <span className="text-ink">{current.label}</span>
      </p>
    );
  }
  return (
    <fieldset className={className}>
      <legend className="eyebrow mb-3 text-taupe">
        Size — <span className="text-ink">{current.label}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {product.variants.map((v) => {
          const info = getPrice(product, v, now);
          const out = v.stock <= 0;
          return (
            <label
              key={v.id}
              className={`relative flex cursor-pointer items-baseline gap-3 border px-4 py-3 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 ${
                out ? "cursor-not-allowed border-line text-taupe" : "border-line-strong hover:border-ink"
              }`}
            >
              <input
                type="radio"
                name={`variant-${layoutKey}-${product.slug}`}
                value={v.id}
                checked={v.id === value}
                disabled={out}
                onChange={() => onChange(v.id)}
                className="sr-only"
              />
              <span className={out ? "line-through decoration-1" : ""}>{v.label}</span>
              <span className="price text-taupe">{out ? "Sold out" : formatPrice(info.price)}</span>
              {v.id === value && (
                <motion.span
                  layoutId={`variant-${layoutKey}-${product.slug}`}
                  className="absolute inset-0 border border-ink"
                  transition={{ duration: 0.4, ease: EASE }}
                />
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
