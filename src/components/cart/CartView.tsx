"use client";

import Link from "next/link";
import { AnimatePresence } from "motion/react";
import { useStore } from "@/lib/store";
import { getBestsellers, getCartRecommendations } from "@/lib/products";
import { CartLineItem } from "./CartLineItem";
import { DiscountForm } from "./DiscountForm";
import { FreeShippingMeter } from "./FreeShippingMeter";
import { Nudges, TotalsList } from "./TotalsList";
import { ButtonLink } from "../ui/Button";
import { LockIcon, TruckIcon } from "../ui/Icons";
import { ProductRail } from "../product/ProductRail";
import { getShippingMethod } from "@/lib/commerce";

export function CartView() {
  const { lines, totals, hydrated, itemCount, clearCart } = useStore();

  if (!hydrated) return <div className="container-luxe min-h-[40vh]" aria-busy="true" />;

  if (!lines.length) {
    return (
      <>
        <section className="container-luxe pb-10">
          <div className="border-t border-line pt-14">
            <p className="font-serif text-4xl leading-tight">Your bag is empty.</p>
            <p className="mt-4 max-w-md text-umber">Discover formulas composed with the rigour of a laboratory and the soul of a fragrance house.</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <ButtonLink href="/shop" arrow>
                Shop the collection
              </ButtonLink>
              <ButtonLink href="/offers" variant="outline">
                Current offers
              </ButtonLink>
            </div>
          </div>
        </section>
        <ProductRail eyebrow="Begin your ritual" title="Most _loved_" products={getBestsellers(4)} />
      </>
    );
  }

  const standard = getShippingMethod("standard");

  return (
    <>
      <section className="container-luxe pb-20">
        <div className="grid gap-14 border-t border-line pt-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between pb-2 text-sm text-taupe">
              <span className="price">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
              <button type="button" onClick={clearCart} className="eyebrow link-underline-static pb-0.5 hover:text-ink">
                Empty bag
              </button>
            </div>
            <ul>
              <AnimatePresence initial={false}>
                {lines.map((l) => (
                  <CartLineItem key={l.key} line={l} large />
                ))}
              </AnimatePresence>
            </ul>
            <Nudges totals={totals} className="mt-6" />
            <Link href="/shop" className="eyebrow link-underline-static mt-8 inline-block pb-1">
              Continue shopping
            </Link>
          </div>

          <aside className="lg:col-span-4 lg:col-start-9" aria-label="Order summary">
            <div className="bg-porcelain p-6 sm:p-8 lg:sticky lg:top-32">
              <h2 className="font-serif text-3xl">Summary</h2>
              <div className="mt-6">
                <FreeShippingMeter totals={totals} />
              </div>
              <div className="mt-8">
                <DiscountForm />
              </div>
              <TotalsList totals={totals} className="mt-8 border-t border-line pt-6" />
              <p className="mt-3 flex items-start gap-2 text-xs text-taupe">
                <TruckIcon size={14} className="mt-px shrink-0" />
                Estimate uses standard delivery ({standard.eta}). Express and courier options at checkout. Duties & taxes included.
              </p>
              <ButtonLink href="/checkout" className="mt-8 w-full">
                <span className="flex items-center gap-3">
                  <LockIcon size={15} /> Proceed to checkout
                </span>
              </ButtonLink>
              <p className="mt-4 text-center text-xs text-taupe">Demo store — no payment is processed.</p>
            </div>
          </aside>
        </div>
      </section>
      <ProductRail eyebrow="Complete the ritual" title="Chosen _for your bag_" products={getCartRecommendations(lines.map((l) => l.slug), 4)} />
    </>
  );
}
