"use client";

import { useNow } from "@/lib/hooks";
import { formatPrice } from "@/lib/commerce";
import { getPrice, multiBuyFor, saleFor } from "@/lib/promotions";
import { defaultVariant, isInStock } from "@/lib/products";
import type { Product, Variant } from "@/lib/types";

/** Price with original price struck through and a discount badge when on offer. */
export function PriceTag({
  product,
  variant,
  qty = 1,
  size = "md",
  showFrom = false,
  showPercent = true,
  className = "",
  tone = "dark",
}: {
  product: Product;
  variant?: Variant;
  qty?: number;
  size?: "sm" | "md" | "lg";
  showFrom?: boolean;
  showPercent?: boolean;
  className?: string;
  tone?: "dark" | "light";
}) {
  const now = useNow();
  const v = variant ?? defaultVariant(product);
  const info = getPrice(product, v, now);
  const prices = new Set(product.variants.map((x) => x.price));
  const from = showFrom && prices.size > 1;
  const text = size === "lg" ? "text-2xl" : size === "sm" ? "text-[0.8rem]" : "text-sm";
  const muted = tone === "light" ? "text-ivory/55" : "text-taupe";
  return (
    <span className={`price inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 ${text} ${className}`}>
      {from && <span className={`${muted} text-[0.75em]`}>From</span>}
      <span className={info.compareAt ? (tone === "light" ? "text-ivory" : "text-ink") : ""}>
        <span className="sr-only">{info.compareAt ? "Sale price " : "Price "}</span>
        {formatPrice(info.price * qty)}
      </span>
      {info.compareAt && (
        <s className={`${muted} decoration-1`}>
          <span className="sr-only">Original price </span>
          {formatPrice(info.compareAt * qty)}
        </s>
      )}
      {showPercent && info.percentOff ? (
        <span
          className={`self-center px-1.5 py-0.5 text-[0.65rem] font-semibold tracking-wide ${
            tone === "light" ? "bg-champagne text-ink" : "bg-ink text-ivory"
          }`}
        >
          −{info.percentOff}%
        </span>
      ) : null}
    </span>
  );
}

export interface CardBadge {
  label: string;
  tone: "sale" | "dark" | "light" | "muted";
}

/** Up to two badges for product cards, in order of commercial priority. */
export function useProductBadges(product: Product): CardBadge[] {
  const now = useNow();
  const out: CardBadge[] = [];
  if (!isInStock(product)) return [{ label: "Sold out", tone: "muted" }];
  const sale = saleFor(product, now);
  if (sale) out.push({ label: `−${sale.percent}% ${sale.badge}`, tone: "sale" });
  const set = product.variants.find((v) => v.compareAt && v.compareAt > v.price);
  if (!sale && set) out.push({ label: `Save ${formatPrice(set.compareAt! - set.price)}`, tone: "sale" });
  if (product.badge && product.badge !== "Value set" && product.badge !== "New") out.push({ label: product.badge, tone: "light" });
  if (product.isNew && out.length < 2) out.push({ label: "New", tone: "dark" });
  return out.slice(0, 2);
}

export function BadgeStack({ badges, className = "" }: { badges: CardBadge[]; className?: string }) {
  if (!badges.length) return null;
  const tones: Record<CardBadge["tone"], string> = {
    sale: "bg-champagne text-ink",
    dark: "bg-ink text-ivory",
    light: "bg-ivory/90 text-ink backdrop-blur-sm",
    muted: "bg-ivory/90 text-taupe",
  };
  return (
    <span className={`pointer-events-none flex flex-col items-start gap-1.5 ${className}`}>
      {badges.map((b) => (
        <span key={b.label} className={`eyebrow px-2 py-1.5 !text-[0.55rem] !tracking-[0.16em] ${tones[b.tone]}`}>
          {b.label}
        </span>
      ))}
    </span>
  );
}

/** One-line promotional hint, e.g. "Buy 2, get the 3rd at 50% off". */
export function PromoHint({ product, className = "" }: { product: Product; className?: string }) {
  const now = useNow();
  if (saleFor(product, now)) return null;
  const multi = multiBuyFor(product, now);
  if (!multi) return null;
  return <p className={`meta text-olive ${className}`}>{multi.headline}</p>;
}
