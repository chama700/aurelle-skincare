"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { useStore, MAX_QTY } from "@/lib/store";
import { formatPrice } from "@/lib/commerce";
import { PROMO_CONFIG, getPrice, multiBuyFor, saleFor } from "@/lib/promotions";
import { useNow } from "@/lib/hooks";
import { concernLabels, defaultVariant, getCategoryName, getProductsBySlugs, skinTypeLabels, stockState } from "@/lib/products";
import { finishLabels, formulaLabels, ritualSteps, textureLabels, usageLabels } from "@/lib/taxonomy";
import { Breadcrumbs } from "../ui/PageHero";
import { BellIcon, CheckIcon, GiftIcon, Rating, ReturnIcon, TagIcon, TruckIcon } from "../ui/Icons";
import { QuantityStepper } from "../cart/QuantityStepper";
import { WishlistButton } from "./WishlistButton";
import { AccordionItem } from "../ui/Accordion";
import { EASE } from "../ui/Motion";
import { ProductVisual } from "./ProductVisual";
import { PriceTag } from "./PriceTag";
import { VariantPicker } from "./VariantPicker";
import { StockLine } from "./StockLine";
import { Countdown } from "../promo/Countdown";

export function ProductPurchase({ product }: { product: Product }) {
  const { addToCart, markViewed, notify } = useStore();
  const router = useRouter();
  const now = useNow();
  const [variantId, setVariantId] = useState(defaultVariant(product).id);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  const ctaVisible = useInView(ctaRef, { margin: "-80px 0px 0px 0px" });
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const stock = stockState(variant);
  const soldOut = stock.kind === "out";
  const maxQty = Math.max(1, Math.min(MAX_QTY, variant.stock));
  const safeQty = Math.min(qty, maxQty);
  const price = getPrice(product, variant, now);
  const sale = saleFor(product, now);
  const multi = multiBuyFor(product, now);
  const contains = product.contains ? getProductsBySlugs(product.contains) : [];

  useEffect(() => {
    markViewed(product.slug);
  }, [product.slug, markViewed]);

  const add = () => {
    if (soldOut) return;
    addToCart(product.slug, variant.id, safeQty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  const buyNow = () => {
    if (soldOut) return;
    addToCart(product.slug, variant.id, safeQty, { silent: true });
    router.push("/checkout");
  };

  return (
    <div>
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/shop", label: "Shop" },
          { href: `/shop?category=${product.category}`, label: getCategoryName(product.category) },
          { label: product.name },
        ]}
      />

      <div className="mt-8 flex flex-wrap items-center gap-2">
        {sale && <span className="eyebrow bg-champagne px-2.5 py-1.5 !text-[0.58rem] text-ink">−{sale.percent}% · {sale.badge}</span>}
        {product.badge && <span className="eyebrow bg-sand px-2.5 py-1.5 !text-[0.58rem]">{product.badge}</span>}
        {product.isNew && product.badge !== "New" && <span className="eyebrow bg-ink px-2.5 py-1.5 !text-[0.58rem] text-ivory">New</span>}
        <span className="eyebrow ml-1 text-taupe">
          Step {product.ritualStep} · {ritualSteps[product.ritualStep]}
        </span>
      </div>

      <h1 className="mt-5 font-serif text-[clamp(2.6rem,4.2vw,4rem)] font-light leading-[1]">{product.name}</h1>
      <p className="mt-3 text-lg text-umber">{product.subtitle}</p>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-taupe">
        <a href="#reviews" className="inline-flex items-center gap-2 hover:text-ink">
          <Rating value={product.rating} size={13} />
          <span className="link-underline price">
            {product.rating.toFixed(1)} · {product.reviewCount.toLocaleString("en-US")} reviews
          </span>
        </a>
        <span className="meta">SKU {variant.sku}</span>
      </div>

      <div className="mt-7">
        <PriceTag product={product} variant={variant} size="lg" />
        {price.compareAt && (
          <p className="price mt-1.5 text-sm text-success">You save {formatPrice(price.compareAt - price.price)}</p>
        )}
      </div>

      {sale && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-champagne/60 bg-porcelain px-4 py-3 text-sm">
          <p className="flex items-center gap-2">
            <TagIcon size={15} className="text-champagne-deep" />
            <Link href={sale.href} className="link-underline-static">
              {sale.name}
            </Link>
          </p>
          <Countdown campaign={sale} variant="inline" className="text-umber" />
        </div>
      )}
      {!sale && multi && (
        <p className="mt-5 flex items-center gap-2 border border-olive/30 bg-olive/[0.04] px-4 py-3 text-sm text-olive">
          <TagIcon size={15} /> {multi.headline} — applied automatically in your bag.
        </p>
      )}

      <p className="mt-7 max-w-lg font-serif text-2xl font-light leading-snug">{product.tagline}</p>
      <p className="mt-4 max-w-lg leading-relaxed text-umber">{product.shortDescription}</p>

      {/* At a glance */}
      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-6 text-sm sm:grid-cols-3">
        <Attr label="Texture" value={textureLabels[product.texture]} />
        <Attr label="Finish" value={finishLabels[product.finish]} />
        <Attr label="When" value={usageLabels[product.usage]} />
        <Attr
          label="Skin type"
          value={product.skinTypes.length === 5 ? "All skin types" : product.skinTypes.map((s) => skinTypeLabels[s]).join(", ")}
          wide
        />
        <Attr label="Targets" value={product.concerns.map((c) => concernLabels[c]).join(", ")} wide />
      </dl>

      <VariantPicker product={product} value={variantId} onChange={setVariantId} className="mt-8" layoutKey="pdp" />
      <StockLine state={stock} className="mt-5" />

      {/* Purchase */}
      <div ref={ctaRef} className="mt-5">
        {soldOut ? (
          <div>
            <button
              type="button"
              onClick={() => setNotifyOpen((v) => !v)}
              aria-expanded={notifyOpen}
              className="eyebrow flex h-13 w-full items-center justify-center gap-3 border border-ink transition-colors hover:bg-ink hover:text-ivory"
            >
              <BellIcon size={16} /> Notify me when available
            </button>
            <AnimatePresence initial={false}>
              {notifyOpen && (
                <motion.form
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="overflow-hidden"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const email = new FormData(e.currentTarget).get("email")?.toString() ?? "";
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
                      notify("Enter a valid email address.");
                      return;
                    }
                    setNotifyOpen(false);
                    notify(`We'll email you when ${product.name} ${variant.size} is back.`);
                  }}
                >
                  <div className="flex items-end gap-3 pt-4">
                    <label className="flex-1">
                      <span className="sr-only">Email address</span>
                      <input name="email" type="email" required placeholder="Email address" className="field !pt-2" autoComplete="email" />
                    </label>
                    <button type="submit" className="eyebrow h-10 bg-ink px-5 text-ivory">
                      Notify me
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-taupe">Demo — nothing is sent.</p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <>
            <div className="flex gap-3">
              <QuantityStepper value={safeQty} onChange={setQty} max={maxQty} label={`Quantity of ${product.name}`} />
              <button
                type="button"
                onClick={add}
                className="group/btn relative isolate flex h-13 flex-1 items-center justify-between overflow-hidden bg-ink px-6 text-ivory before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-umber before:transition-transform before:duration-500 before:ease-[var(--ease-luxe)] hover:before:scale-y-100 active:scale-[0.99]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={added ? "added" : "add"}
                    className="eyebrow flex items-center gap-2"
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -12, opacity: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    {added ? (
                      <>
                        <CheckIcon size={15} /> Added to bag
                      </>
                    ) : (
                      "Add to bag"
                    )}
                  </motion.span>
                </AnimatePresence>
                <span className="price text-sm">
                  {price.compareAt && <s className="mr-2 text-ivory/50">{formatPrice(price.compareAt * safeQty)}</s>}
                  {formatPrice(price.price * safeQty)}
                </span>
              </button>
            </div>
            <button
              type="button"
              onClick={buyNow}
              className="eyebrow mt-3 h-13 w-full border border-ink transition-colors hover:bg-ink hover:text-ivory"
            >
              Buy it now
            </button>
          </>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <WishlistButton slug={product.slug} name={product.name} withLabel className="h-10 text-sm" />
        {product.formula.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Formula">
            {product.formula.slice(0, 3).map((f) => (
              <li key={f} className="meta border border-line px-2 py-1 text-taupe">
                {formulaLabels[f]}
              </li>
            ))}
          </ul>
        )}
      </div>

      <ul className="mt-8 grid gap-3 border-y border-line py-6 text-sm text-umber">
        <li className="flex items-center gap-3">
          <TruckIcon size={18} /> Complimentary standard shipping over {formatPrice(PROMO_CONFIG.freeShippingThreshold)} · Ships in 24h
        </li>
        <li className="flex items-center gap-3">
          <ReturnIcon size={18} /> 30-day returns, even if opened
        </li>
        <li className="flex items-center gap-3">
          <GiftIcon size={18} /> Two deluxe samples and linen wrapping with every order
        </li>
      </ul>

      {contains.length > 0 && (
        <div className="mt-8">
          <p className="eyebrow mb-4 text-taupe">Inside the set · {contains.length} full routine steps</p>
          <ul className={`grid gap-2 ${contains.length > 4 ? "grid-cols-5" : contains.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
            {contains.map((c) => (
              <li key={c.slug}>
                <Link href={`/products/${c.slug}`} className="group block" title={c.name}>
                  <div className="relative aspect-[4/5]" style={{ background: c.visual.tone }}>
                    <ProductVisual spec={c.visual} className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <p className="mt-2 text-[0.7rem] leading-tight text-taupe">{c.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8">
        <AccordionItem title="Description" defaultOpen>
          {product.description.map((p, i) => (
            <p key={i} className={i ? "mt-4" : ""}>
              {p}
            </p>
          ))}
        </AccordionItem>
        <AccordionItem title="Details">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <Attr label="Texture" value={product.textureNote} />
            <Attr label="Scent" value={product.scent} />
            <Attr label="Size" value={variant.size} />
            <Attr label="Brand" value={product.brand} />
            <Attr label="Formula" value={product.formula.map((f) => formulaLabels[f]).join(" · ") || "—"} wide />
          </dl>
        </AccordionItem>
        <AccordionItem title="How to use">
          <ol className="space-y-3">
            {product.howToUse.map((s, i) => (
              <li key={i} className="flex gap-4">
                <span className="font-serif text-xl leading-none text-champagne-deep">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </AccordionItem>
        <AccordionItem title="Full ingredient list (INCI)">
          <p className="text-sm leading-relaxed">{product.inci}</p>
          <p className="mt-4 text-xs text-taupe">Ingredient lists may change. Refer to the packaging of your product for the most up-to-date list.</p>
        </AccordionItem>
      </div>

      {/* Sticky mobile purchase bar */}
      <AnimatePresence>
        {!ctaVisible && (
          <motion.div
            className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-line bg-ivory/95 px-[var(--gutter)] py-3 backdrop-blur-md lg:hidden"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-serif text-lg leading-tight">{product.name}</p>
              <p className="price text-xs text-taupe">
                {variant.size} · {formatPrice(price.price)}
                {price.compareAt && <s className="ml-1.5">{formatPrice(price.compareAt)}</s>}
              </p>
            </div>
            <button
              type="button"
              onClick={soldOut ? () => ctaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }) : add}
              className="eyebrow h-12 shrink-0 bg-ink px-6 text-ivory"
            >
              {soldOut ? "Sold out" : added ? "Added" : "Add to bag"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Attr({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-full" : ""}>
      <dt className="eyebrow !text-[0.55rem] text-taupe">{label}</dt>
      <dd className="mt-1 text-ink">{value}</dd>
    </div>
  );
}
