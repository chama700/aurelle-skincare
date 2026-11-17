"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { concernLabels, defaultVariant, getCategoryName, getProduct, skinTypeLabels, stockState } from "@/lib/products";
import { textureLabels, usageLabels } from "@/lib/taxonomy";
import type { Product } from "@/lib/types";
import { useFocusTrap } from "../layout/useFocusTrap";
import { CloseIcon, Rating } from "../ui/Icons";
import { EASE } from "../ui/Motion";
import { QuantityStepper } from "../cart/QuantityStepper";
import { ProductVisual } from "./ProductVisual";
import { WishlistButton } from "./WishlistButton";
import { PriceTag, PromoHint } from "./PriceTag";
import { VariantPicker } from "./VariantPicker";
import { StockLine } from "./StockLine";

export function QuickView() {
  const { quickView, setQuickView } = useStore();
  const pathname = usePathname();
  const product = quickView ? getProduct(quickView) : undefined;

  // Close whenever the route changes (e.g. "Full details")
  useEffect(() => {
    setQuickView(null);
  }, [pathname, setQuickView]);

  return (
    <AnimatePresence>
      {product && <QuickViewPanel key={product.slug} product={product} onClose={() => setQuickView(null)} />}
    </AnimatePresence>
  );
}

function QuickViewPanel({ product, onClose }: { product: Product; onClose: () => void }) {
  const { addToCart } = useStore();
  const panel = useRef<HTMLDivElement>(null);
  const [variantId, setVariantId] = useState(defaultVariant(product).id);
  const [qty, setQty] = useState(1);
  const [view, setView] = useState<"render" | "photo">("render");
  const variant = product.variants.find((v) => v.id === variantId)!;
  const stock = stockState(variant);
  const maxQty = Math.max(1, Math.min(10, variant.stock));
  const safeQty = Math.min(qty, maxQty);
  useFocusTrap(panel, true, onClose);

  return (
    <motion.div className="fixed inset-0 z-[88] flex items-end justify-center sm:items-center sm:p-6" initial="hidden" animate="show" exit="hidden">
      <motion.div
        className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
        variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
        transition={{ duration: 0.5 }}
        onClick={onClose}
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={`Quick view: ${product.name}`}
        className="relative grid max-h-[92dvh] w-full max-w-5xl overflow-y-auto bg-ivory shadow-[0_40px_120px_rgba(42,32,26,0.3)] sm:grid-cols-2"
        data-lenis-prevent
        variants={{ hidden: { opacity: 0, y: 40, scale: 0.98 }, show: { opacity: 1, y: 0, scale: 1 } }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center bg-ivory/80 backdrop-blur-sm hover:bg-sand"
          aria-label="Close quick view"
        >
          <CloseIcon size={20} />
        </button>

        <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[560px]" style={{ background: product.visual.tone }}>
          <AnimatePresence initial={false}>
            <motion.div
              key={view}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {view === "render" ? (
                <ProductVisual spec={product.visual} scene="plinth" className="absolute inset-0 h-full w-full" />
              ) : (
                <Image src={product.lifestyle} alt={`${product.name} ritual`} fill sizes="(min-width: 640px) 40vw, 100vw" className="tone-warm object-cover" />
              )}
            </motion.div>
          </AnimatePresence>
          <div className="absolute bottom-3 left-3 flex gap-1.5" role="tablist" aria-label="Image">
            {(["render", "photo"] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={view === k}
                onClick={() => setView(k)}
                className={`eyebrow h-8 px-3 !text-[0.55rem] transition-colors ${view === k ? "bg-ink text-ivory" : "bg-ivory/85 text-ink hover:bg-ivory"}`}
              >
                {k === "render" ? "Product" : "Ritual"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col p-6 sm:p-10">
          <p className="eyebrow text-taupe">{getCategoryName(product.category)}</p>
          <h2 className="mt-3 font-serif text-[2.4rem] font-light leading-[1]">{product.name}</h2>
          <p className="mt-2 text-umber">{product.subtitle}</p>
          <div className="mt-3 flex items-center gap-2 text-sm text-taupe">
            <Rating value={product.rating} size={12} />
            <span className="price">
              {product.rating.toFixed(1)} · {product.reviewCount.toLocaleString("en-US")} reviews
            </span>
          </div>
          <PriceTag product={product} variant={variant} size="lg" className="mt-5" />
          <PromoHint product={product} className="mt-1" />
          <p className="mt-5 text-[0.95rem] leading-relaxed text-umber">{product.shortDescription}</p>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-line py-5 text-sm">
            <div>
              <dt className="eyebrow !text-[0.55rem] text-taupe">Texture</dt>
              <dd className="mt-1">{textureLabels[product.texture]} — {product.textureNote.toLowerCase()}</dd>
            </div>
            <div>
              <dt className="eyebrow !text-[0.55rem] text-taupe">When</dt>
              <dd className="mt-1">{usageLabels[product.usage]}</dd>
            </div>
            <div>
              <dt className="eyebrow !text-[0.55rem] text-taupe">Skin type</dt>
              <dd className="mt-1">{product.skinTypes.length === 5 ? "All skin types" : product.skinTypes.map((s) => skinTypeLabels[s]).join(", ")}</dd>
            </div>
            <div>
              <dt className="eyebrow !text-[0.55rem] text-taupe">Targets</dt>
              <dd className="mt-1">{product.concerns.map((c) => concernLabels[c]).join(", ")}</dd>
            </div>
          </dl>

          <VariantPicker product={product} value={variantId} onChange={setVariantId} className="mt-6" layoutKey="qv" />
          <StockLine state={stock} className="mt-4" />

          <div className="mt-5 flex gap-3">
            <QuantityStepper value={safeQty} onChange={setQty} max={maxQty} label={`Quantity of ${product.name}`} />
            <button
              type="button"
              disabled={stock.kind === "out"}
              onClick={() => {
                addToCart(product.slug, variant.id, safeQty);
                onClose();
              }}
              className="eyebrow flex h-13 flex-1 items-center justify-center bg-ink px-6 text-ivory transition-colors hover:bg-umber disabled:cursor-not-allowed disabled:bg-line-strong disabled:text-ivory"
            >
              {stock.kind === "out" ? "Sold out" : "Add to bag"}
            </button>
          </div>
          <div className="mt-5 flex items-center justify-between gap-4">
            <WishlistButton slug={product.slug} name={product.name} withLabel className="h-10 text-sm" />
            <Link href={`/products/${product.slug}`} onClick={onClose} className="eyebrow link-underline-static pb-0.5">
              Full details
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
