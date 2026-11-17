"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ingredients } from "@/lib/content";
import { getProduct } from "@/lib/products";
import { Botanical } from "../ui/Botanical";
import { EASE, Reveal, SplitText } from "../ui/Motion";
import { TextLink } from "../ui/Button";
import { ProductVisual } from "../product/ProductVisual";

const FEATURED = ["vitamin-c", "hyaluronic-acid", "sea-buckthorn", "damask-rose"];

export function IngredientSpotlight() {
  const list = FEATURED.map((s) => ingredients.find((i) => i.slug === s)!);
  const [active, setActive] = useState(0);
  const ing = list[active];
  const product = getProduct(ing.products[0])!;

  return (
    <section className="bg-olive py-28 text-ivory sm:py-40" aria-labelledby="ingredients-title">
      <div className="container-luxe">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Reveal>
              <p className="eyebrow text-ivory/60">Ingredient spotlight</p>
            </Reveal>
            <SplitText id="ingredients-title" as="h2" accent="text-champagne" text="Nature, _measured_" className="display mt-5 text-[clamp(2.6rem,5.4vw,5.2rem)]" />
          </div>
          <Reveal delay={0.1}>
            <TextLink href="/ingredients" className="text-ivory">
              The ingredient library
            </TextLink>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Selector */}
          <div className="lg:col-span-4" role="tablist" aria-label="Ingredients">
            {list.map((item, i) => (
              <button
                key={item.slug}
                role="tab"
                id={`ing-tab-${item.slug}`}
                aria-selected={active === i}
                aria-controls="ing-panel"
                onClick={() => setActive(i)}
                className="group flex w-full items-baseline gap-5 border-t border-ivory/20 py-6 text-left last:border-b"
              >
                <span className="eyebrow w-6 text-ivory/50">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1">
                  <span
                    className={`block font-serif text-3xl font-light transition-colors duration-500 sm:text-4xl ${
                      active === i ? "text-ivory" : "text-ivory/45 group-hover:text-ivory/80"
                    }`}
                  >
                    {item.name}
                  </span>
                  <span className={`mt-1 block text-sm transition-colors ${active === i ? "text-ivory/70" : "text-ivory/35"}`}>
                    {item.origin}
                  </span>
                </span>
                <motion.span
                  className="h-1.5 w-1.5 rotate-45 bg-champagne"
                  animate={{ opacity: active === i ? 1 : 0, scale: active === i ? 1 : 0 }}
                />
              </button>
            ))}
          </div>

          {/* Panel */}
          <div id="ing-panel" role="tabpanel" aria-labelledby={`ing-tab-${ing.slug}`} className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={ing.slug}
                className="grid gap-8 sm:grid-cols-2"
                initial="hidden"
                animate="show"
                exit="exit"
              >
                <motion.div
                  className="relative aspect-[4/5] overflow-hidden bg-ivory/10"
                  variants={{
                    hidden: { clipPath: "inset(0% 0% 100% 0%)" },
                    show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1, ease: EASE } },
                    exit: { clipPath: "inset(100% 0% 0% 0%)", transition: { duration: 0.5, ease: EASE } },
                  }}
                >
                  {ing.image ? (
                    <Image src={ing.image} alt={`${ing.name} — ${ing.origin}`} fill sizes="(min-width: 1024px) 30vw, 90vw" className="tone-warm object-cover" />
                  ) : null}
                  <div className="absolute bottom-0 left-0 w-[46%] p-3">
                    <div className="relative aspect-[4/5]" style={{ background: product.visual.tone }}>
                      <ProductVisual spec={product.visual} className="absolute inset-0 h-full w-full" />
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  className="flex flex-col"
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE, delay: 0.2 } },
                    exit: { opacity: 0, y: -10, transition: { duration: 0.3 } },
                  }}
                >
                  <Botanical kind={ing.illustration} className="h-28 w-24 text-champagne" />
                  <p className="eyebrow mt-6 text-ivory/60">
                    {ing.family} · {ing.latin}
                  </p>
                  <p className="mt-4 font-serif text-3xl font-light leading-tight sm:text-4xl">{ing.summary}</p>
                  <p className="mt-5 leading-relaxed text-ivory/75">{ing.story}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {ing.benefits.map((b) => (
                      <li key={b} className="border border-ivory/25 px-3 py-1.5 text-xs">
                        {b}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/products/${product.slug}`} className="group mt-auto flex items-center justify-between border-t border-ivory/20 pt-5">
                    <span>
                      <span className="eyebrow block text-ivory/50">Found in</span>
                      <span className="mt-1 block font-serif text-xl">{product.name}</span>
                    </span>
                    <span className="eyebrow link-underline-static pb-1">Shop</span>
                  </Link>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
