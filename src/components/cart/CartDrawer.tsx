"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import { getCartRecommendations, defaultVariant } from "@/lib/products";
import { CloseIcon, LockIcon, PlusIcon } from "../ui/Icons";
import { EASE } from "../ui/Motion";
import { Button } from "../ui/Button";
import { CartLineItem } from "./CartLineItem";
import { DiscountForm } from "./DiscountForm";
import { FreeShippingMeter } from "./FreeShippingMeter";
import { Nudges, TotalsList } from "./TotalsList";
import { ProductVisual } from "../product/ProductVisual";
import { PriceTag } from "../product/PriceTag";
import { useFocusTrap } from "../layout/useFocusTrap";

export function CartDrawer() {
  const { cartOpen, setCartOpen, lines, itemCount, totals, addToCart, setQuickView } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const close = () => setCartOpen(false);
  useFocusTrap(panel, cartOpen, close);

  useEffect(() => {
    setCartOpen(false);
  }, [pathname, setCartOpen]);

  const suggestions = getCartRecommendations(
    lines.map((l) => l.slug),
    lines.length ? 3 : 4,
  );

  const add = (slug: string) => {
    const p = suggestions.find((x) => x.slug === slug)!;
    if (p.variants.length > 1) setQuickView(slug);
    else addToCart(slug, defaultVariant(p).id, 1, { silent: true });
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div className="fixed inset-0 z-[80]" initial="hidden" animate="show" exit="hidden">
          <motion.div
            className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
            transition={{ duration: 0.6 }}
            onClick={close}
          />
          <motion.aside
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-ivory shadow-[0_0_80px_rgba(42,32,26,0.18)]"
            variants={{ hidden: { x: "100%" }, show: { x: "0%" } }}
            transition={{ duration: 0.85, ease: EASE }}
          >
            <header className="flex h-[76px] shrink-0 items-center justify-between border-b border-line px-6 sm:px-8">
              <h2 className="font-serif text-2xl">
                Your bag <span className="price ml-1 align-super font-sans text-xs text-taupe">({itemCount})</span>
              </h2>
              <button type="button" onClick={close} aria-label="Close bag" className="-mr-2 flex h-11 w-11 items-center justify-center hover:opacity-60">
                <CloseIcon size={22} />
              </button>
            </header>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col overflow-y-auto px-6 py-10 sm:px-8" data-lenis-prevent>
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.25 }}>
                  <p className="font-serif text-4xl leading-tight">Your bag is waiting to be filled.</p>
                  <p className="mt-4 max-w-sm text-taupe">Begin with one of our most-loved formulas.</p>
                </motion.div>
                <Suggestions products={suggestions} onAdd={add} delay={0.35} />
                <Link href="/shop" className="eyebrow link-underline-static mt-10 self-start pb-1">
                  Explore all products
                </Link>
              </div>
            ) : (
              <>
                <div className="border-b border-line px-6 py-5 sm:px-8">
                  <FreeShippingMeter totals={totals} />
                </div>
                <div className="flex-1 overflow-y-auto px-6 sm:px-8" data-lenis-prevent>
                  <ul>
                    <AnimatePresence initial={false}>
                      {lines.map((line) => (
                        <CartLineItem key={line.key} line={line} onNavigate={close} />
                      ))}
                    </AnimatePresence>
                  </ul>
                  <Nudges totals={totals} className="pt-5" />
                  <div className="py-6">
                    <DiscountForm compact />
                  </div>
                  {suggestions.length > 0 && (
                    <div className="border-t border-line pb-8 pt-6">
                      <p className="eyebrow text-taupe">Complete your ritual</p>
                      <Suggestions products={suggestions} onAdd={add} />
                    </div>
                  )}
                </div>
                <footer className="shrink-0 border-t border-line bg-porcelain px-6 py-5 sm:px-8">
                  <TotalsList totals={totals} />
                  <Button
                    className="mt-5 w-full"
                    onClick={() => {
                      close();
                      router.push("/checkout");
                    }}
                  >
                    <span className="flex items-center gap-3">
                      <LockIcon size={15} /> Checkout
                    </span>
                  </Button>
                  <Link href="/cart" onClick={close} className="eyebrow link-underline mt-4 block text-center">
                    View full bag
                  </Link>
                </footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Suggestions({
  products,
  onAdd,
  delay = 0,
}: {
  products: ReturnType<typeof getCartRecommendations>;
  onAdd: (slug: string) => void;
  delay?: number;
}) {
  return (
    <ul className="mt-5 space-y-4">
      {products.map((p, i) => (
        <motion.li
          key={p.slug}
          className="flex items-center gap-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: delay + i * 0.08 }}
        >
          <Link href={`/products/${p.slug}`} className="relative h-20 w-16 shrink-0" style={{ background: p.visual.tone }} aria-label={p.name}>
            <ProductVisual spec={p.visual} className="absolute inset-0 h-full w-full" />
          </Link>
          <div className="min-w-0 flex-1">
            <Link href={`/products/${p.slug}`} className="font-serif text-lg leading-tight hover:text-umber">
              {p.name}
            </Link>
            <p className="truncate text-xs text-taupe">{p.subtitle}</p>
            <PriceTag product={p} size="sm" showFrom showPercent={false} />
          </div>
          <button
            type="button"
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-ink transition-colors hover:bg-ink hover:text-ivory"
            onClick={() => onAdd(p.slug)}
            aria-label={p.variants.length > 1 ? `Choose a size of ${p.name}` : `Add ${p.name} to bag`}
          >
            <PlusIcon size={15} />
          </button>
        </motion.li>
      ))}
    </ul>
  );
}
