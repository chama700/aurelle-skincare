"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useStore, MAX_QTY, type CartLine } from "@/lib/store";
import { formatPrice } from "@/lib/commerce";
import { stockState } from "@/lib/products";
import { ProductVisual } from "../product/ProductVisual";
import { QuantityStepper } from "./QuantityStepper";
import { EASE } from "../ui/Motion";

export function CartLineItem({ line, onNavigate, large = false }: { line: CartLine; onNavigate?: () => void; large?: boolean }) {
  const { setQty, removeFromCart, moveToWishlist } = useStore();
  const { product, variant } = line;
  const max = Math.max(1, Math.min(MAX_QTY, variant.stock));
  const stock = stockState(variant);
  const percent = line.compareAt ? Math.round((1 - line.unit / line.compareAt) * 100) : 0;
  const href = `/products/${product.slug}`;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.35 } }}
      transition={{ duration: 0.6, ease: EASE }}
      className={`flex gap-4 border-b border-line sm:gap-5 ${large ? "py-8" : "py-6"}`}
    >
      <Link
        href={href}
        onClick={onNavigate}
        className={`relative shrink-0 overflow-hidden ${large ? "h-40 w-32 sm:h-48 sm:w-40" : "h-32 w-26"}`}
        style={{ background: product.visual.tone }}
        aria-label={product.name}
      >
        <ProductVisual spec={product.visual} className="absolute inset-0 h-full w-full" />
        {line.campaign && (
          <span className="eyebrow absolute left-1.5 top-1.5 bg-champagne px-1.5 py-1 !text-[0.5rem] !tracking-[0.14em] text-ink">
            −{line.campaign.percent}%
          </span>
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link href={href} onClick={onNavigate} className={`font-serif leading-tight hover:text-umber ${large ? "text-2xl" : "text-xl"}`}>
              {product.name}
            </Link>
            <p className="mt-1 text-sm text-taupe">{variant.label}</p>
            <p className="price mt-1 text-xs text-taupe">
              {formatPrice(line.unit)} each
              {line.compareAt ? (
                <>
                  {" "}
                  · <s>{formatPrice(line.compareAt)}</s>
                  {percent ? <span className="ml-1 text-success">−{percent}%</span> : null}
                </>
              ) : null}
            </p>
            {large && <p className="meta mt-1 text-taupe">SKU {variant.sku}</p>}
            {stock.kind === "low" && <p className="mt-1 text-xs text-champagne-deep">{stock.label}</p>}
          </div>
          <div className="price shrink-0 text-right text-sm">
            <p>{formatPrice(line.lineTotal)}</p>
            {line.compareAt && <s className="text-xs text-taupe">{formatPrice(line.listTotal)}</s>}
          </div>
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-4">
          <QuantityStepper
            size="sm"
            min={0}
            max={max}
            value={line.qty}
            onChange={(n) => setQty(line.slug, line.variantId, n)}
            label={`Quantity for ${product.name}`}
          />
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="eyebrow link-underline-static pb-0.5 !text-[0.58rem] text-taupe hover:text-ink"
              onClick={() => moveToWishlist(line.slug, line.variantId)}
            >
              Save for later
            </button>
            <button
              type="button"
              className="eyebrow link-underline-static pb-0.5 !text-[0.58rem] text-taupe hover:text-ink"
              onClick={() => removeFromCart(line.slug, line.variantId)}
            >
              Remove
            </button>
          </div>
        </div>
        {line.qty >= max && max < MAX_QTY && <p className="mt-2 text-xs text-taupe">Maximum available quantity in your bag.</p>}
      </div>
    </motion.li>
  );
}
