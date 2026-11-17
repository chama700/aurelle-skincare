"use client";

import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/lib/store";
import { getBestsellers, getProductsBySlugs, isInStock } from "@/lib/products";
import { ProductCard } from "./ProductCard";
import { ButtonLink } from "../ui/Button";
import { EASE } from "../ui/Motion";
import { ProductRail } from "./ProductRail";

export function WishlistView() {
  const { wishlist, hydrated, addManyToCart } = useStore();
  const items = getProductsBySlugs(wishlist);
  const available = items.filter(isInStock);

  if (!hydrated) return <div className="container-luxe min-h-[40vh]" aria-busy="true" />;

  if (!items.length) {
    return (
      <>
        <section className="container-luxe pb-10">
          <div className="border-t border-line pt-14">
            <p className="max-w-xl font-serif text-4xl leading-tight">Nothing saved yet.</p>
            <p className="mt-4 max-w-md text-umber">Tap the heart on any formula to keep it here for later — your wishlist is saved on this device.</p>
            <ButtonLink href="/shop" arrow className="mt-10">
              Explore the collection
            </ButtonLink>
          </div>
        </section>
        <ProductRail eyebrow="Start here" title="Most _loved_" products={getBestsellers(4)} />
      </>
    );
  }

  return (
    <section className="container-luxe pb-28 sm:pb-40">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
        <p className="text-sm text-taupe">
          {items.length} saved {items.length === 1 ? "formula" : "formulas"}
        </p>
        <button
          type="button"
          disabled={!available.length}
          onClick={() => addManyToCart(available.map((p) => ({ slug: p.slug })))}
          className="eyebrow h-12 border border-ink px-6 transition-colors hover:bg-ink hover:text-ivory disabled:border-line-strong disabled:text-taupe disabled:hover:bg-transparent"
        >
          {available.length === items.length ? "Add all to bag" : `Add ${available.length} available to bag`}
        </button>
      </div>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {items.map((p) => (
            <motion.li
              key={p.slug}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <ProductCard product={p} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}
